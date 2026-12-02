# 陽イオン・陰イオン 電気分解シミュレーター

TypeScript + React + HTML5 Canvas を用いて、電解質水溶液の電気分解における**陽イオン（カチオン）・陰イオン（アニオン）の泳動**、**導線内の自由電子（$e^-$）の流れ**、**電極での酸化・還元反応**、および**物質量（mol）の相対変化**をリアルタイムで可視化するインタラクティブ・シミュレーターです。

## 主な機能

* **3種類の電解質水溶液の切り替え**
  * **塩化銅(II)水溶液 ($\mathrm{CuCl_2}$)**：陰極で $\mathrm{Cu^{2+}}$ が還元されて赤褐色の銅（$\mathrm{Cu}$）が析出し、反応の進行に応じて水溶液の青色が徐々に薄くなります。
  * **塩酸 ($\mathrm{HCl}$)**：陰極から水素ガス（$\mathrm{H_2}$）、陽極から塩素ガス（$\mathrm{Cl_2}$）の気泡が $1:1$ の比率で発生します。
  * **水酸化ナトリウム水溶液 ($\mathrm{NaOH}$)**：陰極側へ引き寄せられる $\mathrm{Na^+}$ は反応せず水分子から水素ガス（$\mathrm{H_2}$）が発生し、陽極からは酸素ガス（$\mathrm{O_2}$）が $2:1$ の体積比で発生します。
* **電源・電圧リアルタイム制御**
  * 電源の ON/OFF（一時停止・再開）、リセット、および $0.0\mathrm{V} \sim 12.0\mathrm{V}$ の電圧調整スライダーに連動して、イオンのドリフト速度、電子の移動速度、気泡の発生頻度が変化します。
* **化学反応式と定量モニター**
  * 選択中の電解質に応じた**電離式・陽極反応式（酸化）・陰極反応式（還元）・全体の化学反応式**と解説を表示します。
  * 流れた電子（$e^-$）の相対量に応じた、陽極・陰極それぞれの生成物モル比カウンターを備えています。

## フォルダ構成

```text
electrolysis-simulator/
├── index.html
├── package.json
├── postcss.config.js
├── README.md
├── tailwind.config.js
├── tsconfig.json
├── vite.config.ts
└── src/
    ├── ElectrolysisSimulator.tsx
    ├── index.css
    └── main.tsx
技術スタック
言語・フレームワーク: TypeScript, React, Vite
スタイリング・アイコン: Tailwind CSS, Lucide React
描画: HTML5 Canvas (requestAnimationFrame)
セットアップと起動方法
cd electrolysis-simulator
npm install
npm run dev
プロダクションビルドを作成する場合は以下を実行します。
npm run build
npm run preview
補足
本シミュレーターは、イオンの電気泳動と電極反応の仕組みや化学量論比を直感的に理解するための教育・可視化向けモデルです。
