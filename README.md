<div align="center">
  <img src="docs/assets/readme-banner.gif" width="720" alt="Miku Study Studio — a little better every beat">
  <h1>Miku Study Studio</h1>
  <p><strong>初音ミクと、ひとつずつ。</strong><br>Study in sync. Play between sessions. A little better every beat.</p>
  <p><a href="https://miku-study-studio.pages.dev/"><strong>Play the studio</strong></a> · <a href="#english">English</a> · <a href="CHANGELOG.md">Release notes</a> · <a href="SECURITY.md">Security</a></p>
  <img src="https://img.shields.io/badge/version-0.1.0--alpha-1eb6a8?style=flat" alt="Version 0.1.0 alpha">
  <img src="https://img.shields.io/badge/hosting-Cloudflare%20Pages-1b9a91?style=flat" alt="Cloudflare Pages">
  <img src="https://img.shields.io/badge/auth-Firebase-2b7f83?style=flat" alt="Firebase Auth">
</div>

## 勉強を、もう少し楽しく。

毎日の小さな努力を、ミクと一緒にステージに変えていく、非公式の学習ゲームです。

| スタジオ | 機能 |
| --- | --- |
| Focus | 15・25・50分の集中タイマーと休憩。集中完了でネギを獲得 |
| Learn | C++・数学・学習法のクイズ。解説付き |
| Play | 4レーンの無音タイミングミニゲーム |
| Stage | 獲得したネギでアクセサリーや背景を解放 |
| Account | Googleログインは任意。学習ゲームの進捗を個人のアカウントに同期 |

スマートフォン、タブレット、デスクトップ対応。明暗テーマ・モーション軽減設定にも対応しています。

## English

A free, unofficial fan-made study game inspired by Hatsune Miku. Use a focus timer or a short quiz to collect leeks, then unlock stage backgrounds and companion accessories. Play a silent original four-lane timing game during study breaks.

- Responsive, Apple-inspired layout with system light/dark mode.
- Optional Google sign-in and private progress sync; guest mode is available without an account.
- Device-local study checklist, 24 practice questions, 4 companion styles, 4 stage themes.
- Music links open official external services; no songs or audio are downloaded, hosted, reconstructed, or autoplayed.
- Free Cloudflare Pages static hosting and Firebase Spark. No ads, purchases, analytics, or paid features.

### Run locally

No build or dependency installation is required. Node is only needed for the test runner.

```sh
npm test
python3 -m http.server 8000 --directory public
```

Open http://localhost:8000. Guest mode works locally, Google login requires a separately authorized domain. Firebase web API configuration is public; it is not a secret. Firestore rules, not build variables, enforce per-user access.

## Privacy and security

Game aggregates and cosmetic unlocks are saved to a private record scoped to the authenticated UID. No public leaderboard; no personal study checklist in the database. Guest progress and local task data stay separate from signed-in progress. Visitors can delete their synced game state through the account panel.

The project has no payment or advertising integration. Free-tier quotas still apply; service usage may be throttled or unavailable when limits are reached. See [Cloudflare Pages limits](https://developers.cloudflare.com/pages/platform/limits/) and [Firebase pricing](https://firebase.google.com/pricing).

## Credits

Hatsune Miku © Crypton Future Media, INC. All character rights belong to their respective holders. This independent noncommercial fan project is not affiliated with or endorsed by Crypton Future Media. Character artwork follows the [Piapro Character License guidance](https://piapro.net/intl/en_for_creators.html); the code license does not extend to the character or fan artwork. Original linked tracks remain the property of the respective creators and rights holders.

Made with care for students, fans, and small everyday victories.
