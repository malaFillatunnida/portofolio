use laravel::config::database::{ConnectionConfig, Database};
use laravel::config::{self, Env};

#[config::section]
fn database(env: &Env) -> Database {
    let mut database = Database::from_env(env);

    database
        .add_connection(
            "mysql",
            ConnectionConfig::new("mysql://fillscode:fillscode_secret@127.0.0.1:3306/fillscode"),
        )
        .add_connection(
            "sqlite",
            ConnectionConfig::new("sqlite://storage/app/database.sqlite?mode=rwc"),
        )
        .apply_env(env);

    if database.default == "postgres" {
        database.default = "sqlite".to_string();
        database.connections.remove("postgres");
    }

    database
}
