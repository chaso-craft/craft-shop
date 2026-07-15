# Craft Shop

## Supabaseの初期設定

1. Supabase Dashboardの「SQL Editor」で `supabase/orders.sql` を実行します。
2. 「Authentication > Users」で管理者用ユーザーを1名作成します。
3. 作成したユーザーを管理者として登録するため、SQL Editorで次を実行します（メールアドレスは置き換えてください）。

```sql
insert into public.order_admins (user_id)
select id from auth.users where email = 'admin@example.com'
on conflict (user_id) do nothing;
```

4. 公開登録を使わない場合は「Authentication > Providers > Email」の新規登録を無効にします。
5. `.env` の `VITE_SUPABASE_URL` と `VITE_SUPABASE_PUBLISHABLE_KEY` を確認します。

匿名のショップ利用者は注文の追加だけができます。注文の閲覧・ステータス変更・削除・リアルタイム購読は、Supabase Authでログインした管理者だけに許可されます。

## 起動

```powershell
npm install
npm run dev
```

ターミナルに表示されたURLをブラウザで開きます。`file://` でHTMLを直接開く方式は、npmパッケージと環境変数を読み込めないため使用できません。

## 本番ビルド

```powershell
npm run build
npm run preview
```

本番環境にも `.env.example` と同名の環境変数を設定してください。Publishable Keyはブラウザ公開用です。Service Role Keyは絶対にフロントエンドへ設定しないでください。
