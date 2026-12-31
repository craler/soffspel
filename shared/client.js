// En flik äger en plats. Bara rumskoden ingår i adressen som delas.
const RoomClient = (() => {
  function read(key) {
    try { return JSON.parse(sessionStorage.getItem(key)) } catch { return null }
  }
  function save(key, value) {
    try {
      if (value == null) sessionStorage.removeItem(key)
      else sessionStorage.setItem(key, JSON.stringify(value))
      return true
    } catch { return false }
  }
  function joinId() {
    const bytes = crypto.getRandomValues(new Uint8Array(16))
    return Array.from(bytes, n => n.toString(16).padStart(2,'0')).join('')
  }
  async function post(data) {
    const response = await fetch('./room', {
      method:'POST', headers:{'Content-Type':'application/json'},
      body:JSON.stringify(data), signal:AbortSignal.timeout(7000)
    })
    return {gone:response.status === 410, ...await response.json()}
  }

  function create({code, view, error, network, end, busy, storage, send = post}) {
    const slot = 'soffspel:' + code
    const attempt = 'soffspel:join:' + code
    let session = read(slot)
    let joining = read(attempt)
    let polling = false, submitting = false, serial = 0

    function forget() {
      session = joining = null
      save(slot, null)
      save(attempt, null)
    }

    async function request(op, value) {
      const poll = op === 'poll'
      // Återkommande lägesuppdateringar får inte avbryta ett pågående drag
      // genom att göra spelytan inert. Ett vanligt val får alltid gå före.
      const moving = op==='tick' && (value?.event==='aim'||value?.event==='steady'||value?.event==='scan')
      if (submitting || (poll && (!session || polling))) return
      const ticket = ++serial
      const current = session?.state
      if (poll||moving) polling = true
      else {
        submitting = true
        busy(true)
        error('')
      }

      try {
        const data = {op, code:session?.code || code, key:session?.key, version:current?.version}
        if (poll) data.seen = current?.version
        else if (op === 'join') {
          if (joining?.name !== value) {
            joining = {name:value, joinId:joinId()}
            storage(save(attempt, joining))
          }
          Object.assign(data, joining)
        } else data.value = value

        let result
        try { result = await send(data) }
        catch {
          if (ticket === serial) {
            network(true)
            if (!poll) error('Svaret uteble. Försök igen om inget händer.')
          }
          return
        }
        // Ett spelval kan ha gått om en redan påbörjad avläsning.
        if (ticket !== serial) return
        network(false)
        const {state} = result
        if (result.gone || state?.left || state?.closed) {
          forget()
          end(result.error)
          return
        }
        if (result.error) {
          if (moving) return
          if (op === 'join') { joining = null; save(attempt, null) }
          error(result.error)
          return
        }
        // Servern utelämnar oförändrade bilder. Den första avläsningen efter
        // omladdning har inget versionsnummer och hämtar alltid hela vyn.
        if (state.task === true) state.task = current.task
        if (state.i < 0 && state.show === true) state.show = current.show
        if (!session) {
          storage(save(slot, {key:result.key, code:result.code}))
          joining = null
          save(attempt, null)
        }
        session = result
        view(result)
      } finally {
        if (ticket === serial) {
          polling = submitting = false
          if (!moving) busy(false)
        }
      }
    }

    return {
      request,
      preview:async()=>{
        try{ return (await send({op:'preview',code})).game }catch{ return undefined }
      },
      resume:() => {
        if (!session?.key) return false
        request('poll')
        return true
      },
      pendingName:() => joining?.name || ''
    }
  }
  return {create, read, save}
})()
if (typeof module !== 'undefined') module.exports = RoomClient
