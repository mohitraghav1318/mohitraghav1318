-- Run this once, after you have created your account under Authentication > Users.
-- Replace the address with the one you used. The result should show one row with that address.
insert into public.admins (user_id)
select id from auth.users where email = 'you@example.com'
on conflict do nothing;

select u.email as "Can edit the site" from public.admins a join auth.users u on u.id = a.user_id;
