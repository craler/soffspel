CREATE TABLE rooms (
  code TEXT PRIMARY KEY NOT NULL,
  revision TEXT NOT NULL,
  used INTEGER NOT NULL,
  seen TEXT NOT NULL DEFAULT '{}',
  data TEXT NOT NULL
);
--> statement-breakpoint
CREATE TABLE drawings (
  code TEXT NOT NULL REFERENCES rooms(code) ON DELETE CASCADE,
  id TEXT NOT NULL,
  png TEXT NOT NULL,
  PRIMARY KEY (code, id)
);
--> statement-breakpoint
CREATE TABLE room_limits (
  id TEXT PRIMARY KEY NOT NULL,
  minute INTEGER NOT NULL,
  attempts INTEGER NOT NULL
);
--> statement-breakpoint
CREATE INDEX room_limits_minute ON room_limits(minute);
