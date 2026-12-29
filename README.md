# 紳士はふり返らない（試作）
黒スーツのおじさんが、傘1本で巨大なチェスの駒と戦う3Dアクションです。

https://sorafjah.github.io/black-suits/

- 横向き。左スティックで移動、右のボタンは「攻撃」「受け流し」「決め」
- PC：矢印キー＝移動、Z＝攻撃、X＝受け流し、スペース＝決め
- 調整値は `js/cfg.js`、遊びの中身は `js/sim.js`（node だけで動きます。`js/package.json` に type:module が必要）
- `model/man.glb` は `tools/man.py`、`model/knight.bin` は `tools/knight.py` で作ります
- 更新するときは `?v=日付` を index.html と js/*.js でそろえ、cfg.js の VERSION、`#ver`、build コメントも上げます
