-- Pedidos de ejemplo para el demo. Solo en el proyecto Supabase DEMO.
-- Reemplaza el uuid con el del repartidor demo (tabla staff, role = 'rider').
do $$
declare rider uuid := '00000000-0000-0000-0000-000000000000'; -- ← cambiar
begin
  insert into public.orders (id, status, delivery_method, customer, items, subtotal, delivery_fee, discount, total, paid_at, rider_id)
  values
   ('ORD-90001','pending','pickup','{"name":"Ana (demo)","phone":"3300000001","notes":""}',
    '[{"productId":"demo","name":"Alitas BBQ x10","quantity":1,"unitPrice":150,"variants":{},"subtotal":150}]',150,0,0,150,now(),null),
   ('ORD-90002','preparing','table','{"name":"Luis (demo)","phone":"3300000002","tableNumber":"4","notes":""}',
    '[{"productId":"demo","name":"Boneless Búfalo","quantity":2,"unitPrice":120,"variants":{},"subtotal":240}]',240,0,0,240,now(),null),
   ('ORD-90003','ready','delivery','{"name":"Marta (demo)","phone":"3300000003","address":"Av. Santa Margarita 100, Zapopan","lat":20.7313,"lng":-103.4079,"notes":""}',
    '[{"productId":"demo","name":"Combo familiar","quantity":1,"unitPrice":320,"variants":{},"subtotal":320}]',320,45,0,365,now(),rider)
  on conflict (id) do nothing;
end $$;
