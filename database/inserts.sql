-- admin
insert into users (is_admin, name, email, password) values (true, 'Juanes', 'jua@gmail.com', crypt('pepe1234', gen_salt('bf')));

-- cliente
insert into users (is_admin, name, email, password) values (false, 'Jorge', 'jman@gmail.com', crypt('pepe1234', gen_salt('bf')));

-- productos
insert into products(stock, description, name, price, enabled, picture, category)
values (30, 'Protector solar facial SPF 30 con vitamina C', 'Soleil Facial Care 30', 450.00, true, 'http://localhost/backend/products/soleil-facial-care-30/picture', 'Protector solar');

insert into products(stock, description, name, price, enabled, picture, category)
values (25, 'Protector solar corporal SPF 70 para deportes', 'Soleil Sport 70', 750.00, true, 'http://localhost/backend/products/soleil-sport-70/picture', 'Protector solar');

insert into products(stock, description, name, price, enabled, picture, category)
values (40, 'Protector solar infantil SPF 50+ hipoalergénico', 'Soleil Kids 50+', 550.00, false, 'http://localhost/backend/products/soleil-kids-50+/picture', 'Protector solar');

insert into products(stock, description, name, price, enabled, picture, category)
values (4, 'Protector solar en spray SPF 30', 'Soleil Spray 30', 380.00, true, 'http://localhost/backend/products/soleil-spray-30/picture', 'Protector solar');

insert into products(stock, description, name, price, enabled, picture, category)
values (20, 'Crema hidratante facial con ácido hialurónico', 'Soleil Hydra Plus', 420.00, true, 'http://localhost/backend/products/soleil-hydra-plus/picture', 'Cuidado facial');

insert into products(stock, description, name, price, enabled, picture, category)
values (28, 'Serum antiarrugas con retinol', 'Soleil Anti Age Serum', 680.00, true, 'http://localhost/backend/products/soleil-anti-age-serum/picture', 'Cuidado facial');

insert into products(stock, description, name, price, enabled, picture, category)
values (15, 'Limpiador facial en gel para piel mixta', 'Soleil Clean Gel', 320.00, true, 'http://localhost/backend/products/soleil-clean-gel/picture', 'Cuidado facial');

insert into products(stock, description, name, price, enabled, picture, category)
values (5, 'Tónico facial sin alcohol con aloe vera', 'Soleil Toner Plus', 280.00, true, 'http://localhost/backend/products/soleil-toner-plus/picture', 'Cuidado facial');

insert into products(stock, description, name, price, enabled, picture, category)
values (18, 'Mascarilla facial de arcilla purificante', 'Soleil Clay Mask', 350.00, true, 'http://localhost/backend/products/soleil-clay-mask/picture', 'Cuidado facial');

insert into products(stock, description, name, price, enabled, picture, category)
values (45, 'Crema corporal hidratante con manteca de karité', 'Soleil Body Cream', 290.00, true, 'http://localhost/backend/products/soleil-body-cream/picture', 'Cuidado corporal');

insert into products(stock, description, name, price, enabled, picture, category)
values (3, 'Aceite corporal nutritivo con vitamina E', 'Soleil Body Oil', 380.00, true, 'http://localhost/backend/products/soleil-body-oil/picture', 'Cuidado corporal');

insert into products(stock, description, name, price, enabled, picture, category)
values (38, 'Exfoliante corporal con sal marina', 'Soleil Body Scrub', 310.00, true, 'http://localhost/backend/products/soleil-body-scrub/picture', 'Cuidado corporal');

insert into products(stock, description, name, price, enabled, picture, category)
values (25, 'Gel de ducha hidratante con aceite de coco', 'Soleil Shower Gel', 240.00, true, 'http://localhost/backend/products/soleil-shower-gel/picture', 'Cuidado corporal');

insert into products(stock, description, name, price, enabled, picture, category)
values (12, 'Champú reparador con queratina', 'Soleil Hair Repair', 390.00, false, 'http://localhost/backend/products/soleil-hair-repair/picture', 'Cuidado capilar');

insert into products(stock, description, name, price, enabled, picture, category)
values (16, 'Acondicionador sin sulfatos', 'Soleil Hair Conditioner', 340.00, true, 'http://localhost/backend/products/soleil-hair-conditioner/picture', 'Cuidado capilar');

insert into products(stock, description, name, price, enabled, picture, category)
values (8, 'Mascarilla capilar con aceite de argán', 'Soleil Hair Mask', 420.00, true, 'http://localhost/backend/products/soleil-hair-mask/picture', 'Cuidado capilar');

insert into products(stock, description, name, price, enabled, picture, category)
values (14, 'Aceite para el cabello con vitamina B5', 'Soleil Hair Oil', 360.00, true, 'http://localhost/backend/products/soleil-hair-oil/picture', 'Cuidado capilar');

insert into products(stock, description, name, price, enabled, picture, category)
values (20, 'Desodorante natural sin aluminio', 'Soleil Natural Deo', 180.00, true, 'http://localhost/backend/products/soleil-natural-deo/picture', 'Higiene personal');

insert into products(stock, description, name, price, enabled, picture, category)
values (30, 'Jabón de manos antibacterial', 'Soleil Hand Soap', 150.00, false, 'http://localhost/backend/products/soleil-hand-soap/picture', 'Higiene personal');

insert into products(stock, description, name, price, enabled, picture, category)
values (2, 'Crema de manos con glicerina', 'Soleil Hand Cream', 220.00, true, 'http://localhost/backend/products/soleil-hand-cream/picture', 'Higiene personal');

insert into products(stock, description, name, price, enabled, picture, category)
values (10, 'Set de viaje completo Soleil', 'Soleil Travel Kit', 890.00, false, 'http://localhost/backend/products/soleil-travel-kit/picture', 'Sets y regalos');
