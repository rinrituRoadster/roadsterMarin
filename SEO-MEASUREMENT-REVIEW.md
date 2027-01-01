# Episode copy and measurement self-review

Scope: existing episode pages 1 and 2 only, and a production-host check for Google Analytics. No new entry screen, no artwork replacement, no translation, no docs publication.

Original artwork was read and compared: episode 1 is titled 日常。 and depicts the Owner smoking on the balcony after work fatigue; episode 2 is titled 最後のやりたいこと and shows the remaining wish to ride in a convertible and the visit to a used-car shop. The existing episode-content map now carries those titles and short summaries; episodes 3 onward retain the existing fallback until their artwork is reviewed. Character occupations, future plot, and unsupported search-demand claims were not added.

The GA bootstrap loads and configures the tag only on rinrituroadster.github.io. Custom events use the same hostname condition. localhost, 127.0.0.1, and other preview hostnames send no events, even if a gtag function exists. This prevents new local preview contamination; it does not remove historical data or filter the author's visits to production. A production host or domain migration requires updating this explicit host condition.

Validation: production build, existing delivery/slow-network checks, original-image/Git checks, exported episode content/canonical checks, VM tests for preview and production host behavior. Run with Node 21.5.0 and local-network permission. A restricted-network run cancelled socket tests; only the permitted rerun is used to assess success. This is implementation self-review; publication and author review remain separate.

A separate permanent preview will be linked in the PR. Compiled docs are unchanged. No direct main push, merge, or publication.

検証結果：Node21で静的ビルド成功、全23テスト成功。分離チェックアウトの既存docs画像をGit索引に揃えた後に再確認。ソースのテストは変更していません。
