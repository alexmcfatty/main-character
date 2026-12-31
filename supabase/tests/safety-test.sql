\t on
\a
insert into auth.users(id,email) select ('00000000-0000-0000-0000-00000000000'||i)::uuid,i||'@x' from generate_series(1,6) i;
select i,t,mc.clean(t) from (values (1,'kys mate'),(2,E'nice\nkys'),(3,'kill yourself'),(4,'Killed yourself on that set'),(5,'fuck yeah bullshit'),(6,'my maine coon cat'),(7,'spic and span'),(8,'retard-ed r3tard'),(9,'fire retardant'),(10,'Raccoon about abs cocoon'),(11,'i was raped, need help'),(12,'I''ll kill you'),(13,'I''ll kill it tomorrow'),(14,'grapes and rapeseed'),(15,null),(16,'chink in the armour'),(17,'')) v(i,t);
select mc.clean_json('{"cap":"line\nkys","img":"https://x/kys/fag.jpg","p":["a/kys","kys"],"n":3,"b":true,"z":null,"o":{},"l":[],"kys":"x"}');
set role authenticated;
set test.uid='00000000-0000-0000-0000-000000000001';
insert into posts(uid,id,vis,data) values(auth.uid(),'p1','public','{"cap":"you kys","at":1}'),(auth.uid(),'p2','public','{"cap":"fine"}');
insert into posts(uid,id,vis,data) values(auth.uid(),'p1','public','{"cap":"kys again"}') on conflict(uid,id) do update set data=excluded.data,vis=excluded.vis;
select 'saved',id,data from posts;
\set r 'insert into reports(from_uid,about_uid,why,post_id) values(auth.uid(),''00000000-0000-0000-0000-000000000001'',''x'',''p1'');'
:r
set test.uid='00000000-0000-0000-0000-000000000002'; :r
:r
set test.uid='00000000-0000-0000-0000-000000000003'; :r
select 'two people (three reports, plus own)',array_agg(id) from posts;
set test.uid='00000000-0000-0000-0000-000000000004'; :r
select 'three people',array_agg(id) from posts;
set test.uid='00000000-0000-0000-0000-000000000001'; select 'owner',array_agg(id) from posts;
insert into posts(uid,id,vis,data) values(auth.uid(),'p1','public','{"cap":"edit"}') on conflict(uid,id) do update set data=excluded.data; select 'owner can save';
\set ON_ERROR_STOP 0
select * from mc.words limit 1; insert into mc.cleared values(auth.uid(),'p1'); select mc.clean('x');
\set ON_ERROR_STOP 1
reset role; insert into mc.cleared values('00000000-0000-0000-0000-000000000001','p1'); set role authenticated; set test.uid='00000000-0000-0000-0000-000000000005'; select 'cleared',array_agg(id) from posts;
reset role; insert into mc.taken_down values('00000000-0000-0000-0000-000000000001','p2'); set role authenticated; select 'taken down',array_agg(id) from posts;
reset role; insert into messages(from_uid,to_uid,t,at) values('00000000-0000-0000-0000-000000000001','00000000-0000-0000-0000-000000000002',repeat('a ',148)||' kys',1); select 'len',length(t),right(t,5) from messages;
insert into posts select '00000000-0000-0000-0000-000000000006','q'||i,'public','{"cap":"hello there"}' from generate_series(1,1000)i;
update reacts set data=data; insert into reacts(uid,data) select '00000000-0000-0000-0000-000000000006',jsonb_build_object('cm',jsonb_object_agg('k'||i,jsonb_build_array(jsonb_build_object('id',i,'t','great work')))) from generate_series(1,1000)i;
\timing on
set role authenticated; select count(*) from posts; reset role; update reacts set data=data;
