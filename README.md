# Vanilla Degus ウェブサイト

Astro で生成する英語・日本語の静的サイトです。配布ファイルは外部の公式配布ページへ案内し、このリポジトリでは `.jar`、動画ファイル、解析ツールを配信しません。公開サイトに GitHub へのリンクは置きません。外部フォント・CDN も使用しません。

- CurseForge: https://www.curseforge.com/minecraft/mc-mods/vanilla-degus
- Modrinth: https://modrinth.com/mod/vanilla-degus/versions

Home は `draft.md` の MOD 説明を元にした英日フィールドガイドです。v1.7.0（2026年7月6日公開、Minecraft 26.1 / 26.2、Fabric / Forge / NeoForge、破壊的変更なし）の英日記事を掲載しています。未確認のバージョン、対応環境、機能、実績を実際の情報として掲載しないでください。

本文翻訳は `src/i18n/home.ts`、共通 UI は `src/i18n/ui.ts` で管理します。画像は `public/` の実ゲーム画像を使用し、GIF は静止プレビューから手動再生・停止できます。DM Sans / DM Serif Display は npm パッケージからローカル配信し、アイコンは `@lucide/astro` を使用します。テーマの初期値はライトで、利用者の選択を保存します。

## ローカル開発

Node.js 24 と npm を使用します。

```sh
npm ci
npm run dev
```

開発サーバーの表示先（通常 `http://localhost:4321/en/` または `/ja/`）を開きます。

```sh
npm run check
npm run build
npm run preview
```

`check` は Astro / TypeScript の検査、`build` は `dist/` への静的生成、`preview` は生成結果の確認です。依存関係の変更時には `package-lock.json` も更新してください。

ブラウザー検証は、初回に `npx playwright install chromium` を実行してから `npm test` で実行できます。ビルド後にポート 4322 のプレビューを起動し、英日 Home の 320 / 390 / 768 / 1440 / 2560px 表示、画像、GIF の再生・停止、テーマ保存、言語切り替え、JavaScript 無効時の移動、リリース記事、RSS・サイトマップを検査します。スクリーンショットは `test-results/` に出力します。Astro 7 のエージェント自動バックグラウンド化を避けるため、テストのプレビューは `--ignore-lock` で起動し、Playwright が終了させます。実行前にポート 4322 を空けてください。

Azure のリダイレクト・レスポンスヘッダー・404 設定は Astro の開発／プレビューサーバーでは再現されないため、デプロイ後にも確認します。

## 構成とサイト URL

```text
astro.config.ts                     Astro 設定（siteConfig.url を参照）
src/config/site.ts                  公開 URL・サイト名・配布先の一元設定
src/content.config.ts               リリース記事のスキーマ
src/content/releases/en/*.md         英語記事
src/content/releases/ja/*.md         日本語記事
src/pages/                          ページ・RSS・サイトマップなどのルート
public/                             ローカルの静的アセット
public/staticwebapp.config.json     Azure の配信設定
.github/workflows/azure-static-web-apps.yml
dist/                               ビルド成果物（編集しない）
```

**デプロイ前に `src/config/site.ts` の `siteConfig.url` を必ず実在する本番 URL に置き換えてください。** 初期値 `https://vanilla-degus.azurestaticapps.net` は仮の設定値であり、そのホストの取得・稼働を保証するものではありません。HTTPS のオリジンを指定し、パス・クエリ・フラグメントを含めないでください。URL を別ファイルに複製せず、変更後に必ず再ビルドします。プレビューでも検索向けの URL はこの本番設定を参照します。

公開ルートは `/en/`、`/ja/`、各言語の `/releases/` と `/releases/[slug]/`、`/en/rss.xml`、`/ja/rss.xml`、`/sitemap.xml`、`/robots.txt` です。Azure では `/` を `/en/` へ **301** リダイレクトし、存在しない URL は `/404.html` を **404** ステータスで返します。SPA 用の `navigationFallback` は設定しません。

## リリース記事の追加・翻訳

言語に応じて `src/content/releases/en/` または `src/content/releases/ja/` に Markdown を追加します。詳細ページは `getStaticPaths` により `/[lang]/releases/[slug]/` に生成されます。ファイル名ではなく frontmatter の `slug` が公開 URL を決めます。

| フィールド | 型・条件 | 内容 |
| --- | --- | --- |
| `title` | 文字列、必須 | 記事タイトル |
| `description` | 文字列、必須 | 概要・メタ情報 |
| `cover` | `{ src, alt }`、省略可 | ローカル画像パスと翻訳済み代替テキスト。一覧・詳細・OG 画像に使用 |
| `publishedAt` | 日時、必須 | 公開日時 |
| `updatedAt` | 日時、省略可 | 実際の更新日時 |
| `version` | 文字列、必須 | 確認済みのリリース番号（数値扱いにしない） |
| `minecraftVersions` | 文字列配列、必須 | 確認済みの Minecraft 対応バージョン |
| `loaders` | 配列、必須 | `Fabric` / `Forge` / `NeoForge` のみ |
| `breaking` | 真偽値、既定 `false` | 破壊的変更の有無 |
| `draft` | 真偽値、既定 `true` | 下書きかどうか |
| `lang` | `en` または `ja`、必須 | 配置ディレクトリと一致させる |
| `translationKey` | 文字列、必須 | 翻訳間で共有する安定した識別子 |
| `slug` | 小文字英数字をハイフンで区切る文字列、必須 | 同じ言語内で一意の URL |

日時はタイムゾーン付き ISO 8601（例: `2026-01-01T09:00:00+09:00`、または末尾 `Z` の UTC）で記述します。この日時は書式例であり、実際の公開日ではありません。

以下は **公開不可のテンプレート** です。`PLACEHOLDER` をすべて実情報へ置換するまでスキーマ検証にも通りません。実在のリリース・対応バージョン・ローダーを主張する例ではありません。記事ファイルはこの README から自動生成されません。

```yaml
---
title: "PLACEHOLDER: 確認済みのタイトル"
description: "PLACEHOLDER: 実際の変更内容の概要"
publishedAt: "PLACEHOLDER: タイムゾーン付き ISO 8601"
updatedAt: "PLACEHOLDER: 実際の更新日時（未更新なら行を削除）"
version: "PLACEHOLDER"
minecraftVersions: ["PLACEHOLDER"]
loaders: ["PLACEHOLDER"] # 確認後に Fabric / Forge / NeoForge から指定
breaking: false
draft: true
lang: ja
translationKey: "PLACEHOLDER: 翻訳間で同一の安定 ID"
slug: placeholder-release
---
```

本文には確認済みの変更点・注意点・必要なら移行手順を書きます。配布は上記の CurseForge / Modrinth に誘導し、架空のダウンロード URL や `.jar` を追加しないでください。

1. 下書きは必ず `draft: true` のまま作成します。省略しても既定は `true` ですが、明示を推奨します。
2. 英訳・和訳は別ファイルにし、同じリリースの `translationKey` を一致させます。タイトルや slug は翻訳可能です。各言語で slug と translationKey を重複させず、公開後は安易に変更しません。
3. 言語切り替えは **同じ translationKey を持つ公開済み記事のみ** にリンクします。翻訳が存在しない、または下書きなら相手言語のリリース一覧へ戻ります。未公開 URL へのリンクや架空の翻訳は作りません。
4. 実情報への置換・本文・翻訳・配布先を確認し、公開するファイルだけ `draft: false` にします。公開日時だけでは下書きは公開されません。`draft: false` は公開の指示であり、未来日時による予約公開としては運用しないでください。
5. `npm run check && npm run build` を実行し、公開結果を確認してからレビューします。

公開済み記事は `publishedAt` の新しい順に並び、言語別 RSS にも同じ公開条件が適用されます。下書きは詳細ページ・一覧・RSS・サイトマップ・翻訳リンクに出してはいけません。下書きもスキーマ検証の対象なので、ファイルにする際はテンプレートの無効な値を先に修正してください。記事がない言語では空の一覧／フィードを表示します。

## Azure Static Web Apps の準備（管理者が手動で実施）

この変更自体は Azure リソースの作成・課金プラン変更を行いません。

1. Azure Portal で適切なサブスクリプションとリソースグループを選び、**Static Web App** を作成します。プランは **Free** を選択し、確認画面で料金・現在の制限を確認してください。
2. 配布元を「その他 / Other」などの手動デプロイ用にして、既存のワークフローを利用します。Portal で GitHub を接続してワークフローが自動作成された場合は、二重デプロイにならないよう、このリポジトリのワークフローと整理します。
3. 作成したリソースの実際の既定ホスト名を確認し、`src/config/site.ts` の URL を更新します。
4. Portal のデプロイトークン管理からトークンを取得し、GitHub リポジトリの **Settings → Secrets and variables → Actions → New repository secret** に `AZURE_STATIC_WEB_APPS_API_TOKEN` として登録します。引用符・空白・改行を含めず、トークンだけを **1 行** で保存してください。README・ソース・ログには値を書かないでください。
5. `main` へ変更を反映し、Actions の **Deploy built site** が実行・成功したことと、Portal のデプロイ結果および実際のサイトを確認します。

トークンは対象リソース用のものだけを使用し、漏洩・担当変更時にはローテーションします。再発行したら GitHub のシークレットも更新してください。

### `An unknown exception has occurred` がビルド前に出る場合

2026-09-24 の [失敗ジョブ](https://github.com/ychikazawa/vanilla-degus-website/actions/runs/35984254403/job/107583096319) は、Azure デプロイクライアントが `DeploymentId` を出した直後、Oryx / npm のビルド開始前に終了しています。[前日のデバッグログ](https://github.com/ychikazawa/vanilla-degus-website/actions/runs/35853941612/job/107228990271) では、マスクされたデプロイトークンの後に改行が含まれることも確認できます。まずこの入力不備を解消します。この汎用エラーだけでは Azure 側の内部例外や障害の有無までは断定できません。

アップロードとプレビュー削除の両方で、`Prepare deployment token` が前後の空白・改行を除去し、補正した値もマスクしてから Azure アクションに渡します。空の値や内部に空白・制御文字を含む値は、値そのものを表示せず明示的なエラーで停止します。補正の警告が出た場合は、管理者が上記シークレットを改行なしで保存し直してください。失効・別リソース用のトークンを修復する処理ではありません。

同じエラーが続く場合は、対象リソースのトークンを確認し、[Azure Status](https://azure.status.microsoft/)・Azure Portal の **Service Health**・[GitHub Status](https://www.githubstatus.com/) を確認してください。問い合わせには発生時刻（UTC）、リージョン、`DeploymentId`、Actions の URL を添え、トークンは共有しないでください。

### ワークフローの挙動

- `main` への push: Node.js **24** で `npm ci` → `npm run check` → `npm run build` を実行し、`dist/` を本番デプロイします。
- `main` 向け PR の `opened` / `synchronize` / `reopened`: 同じ検証・ビルドを実行します。**同一リポジトリの PR のみ**、トークンが利用可能ならプレビューをデプロイします。
- 同一リポジトリの PR の `closed`（マージを含む）: トークンが利用可能ならプレビュー環境を削除します。このイベントではビルドしません。
- fork の PR: シークレットは通常渡されず、プレビューデプロイ・削除を行いません。必要な場合は保守担当が変更をレビューして同一リポジトリのブランチで検証してください。`pull_request_target` に切り替えて未信頼コードへトークンを渡してはいけません。Dependabot など、同一リポジトリでもシークレットを利用できない PR はデプロイをスキップします。
- トークン未設定／利用不可: **検査・ビルドは通常どおり実行**しますが、デプロイはスキップし、ログとジョブ概要に明記します。**Actions が緑でも「公開済み」を意味しません。** 削除もスキップされた場合は Portal で残存プレビューを確認・削除します。不正・失効したトークンによるデプロイエラーは成功扱いにしません。

Azure のアクションは `skip_app_build: true` で完成済み `dist/` を送るため、Oryx 側での再ビルドはありません。API は配信しません。JavaScript ベースの checkout / setup-node は Node.js 24 対応版、Azure のデプロイは Docker ベースのアクションを使用します。GitHub 権限は `contents: read` のみで、PR コメント用の `repo_token` や書き込み権限は要求しません。プレビュー URL は Actions / Azure Portal で確認します。

## 独自ドメイン・公開前監査

1. Azure Portal のカスタムドメイン設定に従って DNS 所有権を検証します。サブドメインの CNAME、ルートドメインの ALIAS/ANAME 等は Azure と DNS プロバイダーが案内する方式を選択し、検証用 TXT を含め実際の値を確認してください。
2. Azure のマネージド SSL 証明書が発行され HTTPS が有効になるまで待ちます。DNS 伝播・CAA 制限・証明書状態も確認してください。独自ドメイン用の秘密鍵をリポジトリへ置きません。
3. 正規の HTTPS オリジンへ `siteConfig.url` を変更して再ビルド・再デプロイします。旧ドメインが残る場合の正規ドメイン／リダイレクト方針も確認します。
4. 両言語のホーム・一覧・公開記事で canonical、Open Graph の URL / ローカル画像、構造化データの URL、`hreflang` を監査します。存在しない翻訳 URL を公開していないことも確認します。
5. `/sitemap.xml`、`/robots.txt`、両言語の RSS の絶対 URL が新しい本番ドメインであること、下書き・仮 URL・プレビューホストが含まれないことを確認します。
6. `/` の 301、未知のパスの 404、セキュリティヘッダー、CSS・テーマ切り替え・ローカルアセットを実サーバーで確認します。

例（`PLACEHOLDER` を自分の公開ホストに置換して実行）:

```sh
curl -I https://PLACEHOLDER/
curl -I https://PLACEHOLDER/en/
curl -I https://PLACEHOLDER/this-page-does-not-exist/
curl -fsS https://PLACEHOLDER/sitemap.xml
curl -fsS https://PLACEHOLDER/en/rss.xml
curl -fsS https://PLACEHOLDER/ja/rss.xml
```

`staticwebapp.config.json` は一般レスポンスを再検証させ、ハッシュ付きビルドアセットの `/_astro/*` **だけ**を長期 immutable キャッシュにします。手動配置の画像・HTML・RSS などには immutable を付けません。CSP は外部リソースを許可せず、テーマ初期化スクリプトと Astro の埋め込み CSS のため同一ページの inline script/style のみ許可します。解析スクリプトや CDN を追加するために CSP を安易に緩和しないでください。

## 運用チェック

- 公開後は配布先 2 件、各ページのリンク、言語切り替え、RSS、サイトマップ、404 を確認します。配布サイトが一時的にアクセスを制限する場合はブラウザーでも確認し、未確認の URL へ勝手に置換しません。
- 月次・リリース時に Azure Portal の使用量、転送量、保存容量、プレビュー環境数、ビルド／デプロイ失敗、証明書を確認します。Free の具体的な上限は変更され得るため、[Azure の最新クォータ](https://learn.microsoft.com/azure/static-web-apps/quotas) と [料金情報](https://azure.microsoft.com/pricing/details/app-service/static/) を参照してください。無料枠は無制限ではなく、上限到達時の制限や別リソースの課金も確認します。
- プレビューの閉じ忘れやトークン欠落による削除漏れを整理します。不要な API、動画、`.jar`、外部フォント、アクセス解析を追加しません。
- URL・配布先・対応環境は実際の管理情報と照合し、確認できない数字・ロードマップ・対応バージョンは掲載しません。
- Actions / npm 依存関係を更新する際は脆弱性情報を確認し、検査・ビルド・プレビューで回帰確認します。障害時は既知の正常な内容へ revert し、`main` の再デプロイを確認します。