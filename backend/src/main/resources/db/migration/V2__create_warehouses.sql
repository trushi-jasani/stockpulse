CREATE TABLE warehouses (
                            id BIGSERIAL PRIMARY KEY,
                            code VARCHAR(30) NOT NULL UNIQUE,
                            name VARCHAR(100) NOT NULL,
                            address VARCHAR(255) NOT NULL,
                            city VARCHAR(80) NOT NULL,
                            active BOOLEAN NOT NULL DEFAULT TRUE,
                            created_at TIMESTAMP NOT NULL,
                            updated_at TIMESTAMP NOT NULL
);