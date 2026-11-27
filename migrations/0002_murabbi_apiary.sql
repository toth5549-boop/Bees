-- منحل واحد مشترك بين الجوال والكمبيوتر. الحذف يُحفظ هنا ولا يعود من جهاز آخر.
create table if not exists murabbi_apiary (
  id text primary key,
  body text not null,
  rev bigint not null default 1,
  updated_at timestamptz not null default now()
);

create table if not exists murabbi_media (
  id text primary key,
  data text not null,
  updated_at timestamptz not null default now()
);
