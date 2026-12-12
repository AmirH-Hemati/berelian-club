const NPM_PATH = "/root/.nvm/versions/node/v24.22.1/bin/npm";

module.exports = {
  apps: [
    {
      name: "berelian-server",
      cwd: "/opt/berelianbg/apps/server",
      script: NPM_PATH,
      args: "run start",
      interpreter: "none",

      instances: 1,
      exec_mode: "fork",
      autorestart: true,
      watch: false,
      max_memory_restart: "1G",

      out_file: "/opt/berelianbg/logs/server-out.log",
      error_file: "/opt/berelianbg/logs/server-error.log",
      merge_logs: true,
      time: false,
    },

    {
      name: "berelian-client",
      cwd: "/opt/berelianbg/apps/client",
      script: NPM_PATH,
      args: "run start -- -p 3000",
      interpreter: "none",

      instances: 1,
      exec_mode: "fork",
      autorestart: true,
      watch: false,
      max_memory_restart: "1G",

      out_file: "/opt/berelianbg/logs/client-out.log",
      error_file: "/opt/berelianbg/logs/client-error.log",
      merge_logs: true,
      time: false,
    },

    {
      name: "berelian-admin",
      cwd: "/opt/berelianbg/apps/admin",
      script: NPM_PATH,
      args: "run start -- -p 3001",
      interpreter: "none",

      instances: 1,
      exec_mode: "fork",
      autorestart: true,
      watch: false,
      max_memory_restart: "1G",

      out_file: "/opt/berelianbg/logs/admin-out.log",
      error_file: "/opt/berelianbg/logs/admin-error.log",
      merge_logs: true,
      time: false,
    },
  ],
};
