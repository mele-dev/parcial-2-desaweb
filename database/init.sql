DROP SCHEMA IF EXISTS public CASCADE;
CREATE SCHEMA public;

create extension if not exists pgcrypto;

CREATE TABLE users (
    user_id SERIAL PRIMARY KEY,
    is_admin BOOLEAN NOT NULL,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password VARCHAR(255) NULL,
    verified BOOLEAN NOT NULL default false
);

create table products (
    product_id serial primary key, 
    stock int not null,
    description text null,
    name varchar(50) unique not null,
    price numeric not null,
    enabled BOOLEAN not null default true,
    picture text null,
    category varchar(50) not null,
    product_date varchar(10) not null default(NOW()::DATE::text)
);

create table sales(
    sale_id serial primary key,
    user_id int not null references users(user_id),
    date date default now(),
    total numeric not null,
    quantity int not null
);

create table product_snapshot(
    product_sale_id SERIAL PRIMARY KEY,
    product_id int not null,    -- por las dudes
    sale_id int not null references sales(sale_id),
    name_snapshot varchar(50) not null,
    unit_price_snapshot numeric not null,
    picture text null 
);

create table carts (
    cart_id serial primary key,
    user_id int not null,
    foreign key (user_id) references users(user_id)
);

create table cart_products (
    cart_id int not null,
    product_id int not null,
    quantity int not null,
    primary key (cart_id, product_id),
    foreign key (cart_id) references carts(cart_id),
    foreign key (product_id) references products(product_id)
);
