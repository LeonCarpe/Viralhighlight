module.exports = {
    apps: [
        {
            name: 'instagram-service',
            script: 'src/app.js',
            instances: 1,
            autorestart: true,
            watch: false,
            max_memory_restart: '300M',
            env: {
                NODE_ENV: 'production',
                PORT: 3001,
            },
            // Restart on crash, with backoff
            restart_delay: 3000,
            max_restarts: 20,
            // Logs
            out_file: '/var/log/instagram-service/out.log',
            error_file: '/var/log/instagram-service/error.log',
            log_date_format: 'YYYY-MM-DD HH:mm:ss',
        },
    ],
}
