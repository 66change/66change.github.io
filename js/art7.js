/* 主線的插圖：皮箱坐著揮手，零頭銀行的行員端著銀盤；還有零頭存摺 */
const SERVICE = `<svg class="art gold" viewBox="0 0 248 174" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
<ellipse class="o" cx="124" cy="167" rx="122" ry="6"/>
<path class="n" d="M24 152h9v15h-7zM95 152h9l-2 15h-7z"/>
<path class="m" d="M20 138V52c0-18 14-30 44-30s44 12 44 30v86z"/>${SH('M84 25c16 4 24 14 24 27v86H92c4-36 4-80-8-113z')}
<path class="l f" d="M27 138V54c0-14 12-25 37-25s37 11 37 25v84"/><circle class="n" cx="46" cy="44" r="1.6"/><circle class="n" cx="64" cy="40" r="1.6"/><circle class="n" cx="82" cy="44" r="1.6"/>
<path class="w" d="M24 124h80v18H24z"/><path class="m" d="M16 140h96v15H16z"/>
<path class="m" d="M8 104c0-13 21-13 21 0v51H8z"/><circle class="w" cx="18.500" cy="105" r="4.500"/><path class="m" d="M99 104c0-13 21-13 21 0v51H99z"/><circle class="w" cx="109.500" cy="105" r="4.500"/>${SH('M112 96c5 1 8 4 8 8v51h-9V112z')}
<g class="sit">
<path class="w" d="M76 70l3-19 13 2-3 19z"/><text class="n x" x="80.500" y="62" font-family="Gothic" font-size="7.500" transform="rotate(9 84 60)">100</text>
<path class="l b" d="M52 73V60h24v13"/><path class="r" d="M28 73h72v52H28z"/><path class="n" d="M28 73h11v52H28zM89 73h11v52H89z"/>
<circle class="w" cx="54" cy="93" r="8"/><circle class="w" cx="74" cy="93" r="8"/><circle class="n" cx="50.500" cy="95" r="2.400"/><circle class="n" cx="70.500" cy="95" r="2.400"/><path class="r" d="M46 92a8 8 0 0 1 16 0zM66 92a8 8 0 0 1 16 0z"/><path class="l" d="M57 109c6 4 13 3 16-3"/>
<path class="l b" d="M28 101c-5 3-8 1-10-3"/><path class="w" d="M11 98c0-8 13-9 14-1 0 6-14 7-14 1z"/>
<path class="l b" d="M52 125v39H41"/><path class="l b" d="M80 125v6c0 8-7 9-15 8l-27-5-4-9"/>
<g class="hi"><path class="l b" d="M100 100c13 1 20-7 23-20"/><path class="w" d="M116 73c-5-6-9-9-7-12 2-2 6 2 9 5-2-7-4-14-1-15s5 6 6 13c0-8 0-15 3-15s3 7 2 15c2-6 5-13 8-12s1 8-1 14c3-3 6-4 7-2 1 3-5 8-8 14-3 7-15 6-18-5z"/></g>
<path class="l f" d="M145 54c3 6 3 13 1 19M151 58c2 4 2 8 1 12"/>
</g>
<g class="bow">
<path class="n" d="M200 116h26l3 46h-10l-5-32-5 32h-10z"/><path class="n" d="M190 161h19v6h-21c0-3 1-5 2-6zM211 161h19v6h-21c0-3 1-5 2-6z"/>
<path class="n" d="M222 104c9 8 12 24 9 38l-11-16z"/>
<path class="r" d="M224 74l17 5-7 23-17-5z"/><path class="w x" d="M226 80l9 2.600-1.200 4-9-2.600z"/>
<path class="n" d="M168 92c6-14 24-15 36-5 14 11 23 21 22 33l-28 2c-8-12-20-17-34-18z"/><path class="w" d="M166 90l-4 13c8 1 13 3 18 6l6-13z"/><path class="r" d="M173 93l-8-3 1 9zM173 93l7-5 1 9z"/>
<path class="n" d="M206 86c8-3 15-1 19 5l-5 7c-5-4-10-5-16-3z"/><circle class="w" cx="223" cy="95" r="4.500"/>
<path class="n" d="M196 94c-4 14-16 23-35 24l-1-8c12-1 19-7 23-18z"/><path class="w" d="M163 109l-5 .600v9l5-.400z"/><circle class="w" cx="153" cy="114" r="5"/>
<ellipse class="w" cx="138" cy="109" rx="27" ry="5"/><path class="l f" d="M118 109c8 2.600 32 2.600 40 0"/>
<g class="odd"><path class="t" d="M123 101v4c0 4 15 4 15 0v-4z"/><ellipse class="t" cx="130.500" cy="101" rx="7.500" ry="3.200"/><ellipse class="t" cx="147" cy="105" rx="7" ry="3"/></g><path class="l f" d="M139 94v-5M147 96l3-4M130 93l-3-4"/>
<g transform="translate(127 34) rotate(-9 44 34) scale(.84)">${CLERK('')}</g>
</g></svg>`;
Object.assign(ART, {
/* 零頭存摺：合起來的，夾著一支筆 */
odd: `<path class="l f" d="M10 112h100"/><path class="r" d="M22 10h66c5 0 8 3 8 8v78c0 5-3 8-8 8H22z"/>${SH('M84 10c8 0 12 3 12 8v78c0 5-3 8-8 8h-8c6-30 8-62 4-94z')}<path class="n" d="M22 10h12v94H22z"/><path class="w" d="M42 22h44v24H42z"/><path class="l f" d="M48 30h32M48 38h20"/><circle class="t" cx="64" cy="72" r="17"/><circle class="l f" cx="64" cy="72" r="11.500"/><path class="l" d="M64 67v10"/><path class="w" d="M26 104h66v6H26z"/><path class="t" d="M100 24l8 2-10 66-6 8-2-10z"/><path class="n" d="M100 24l8 2 1-8-8-2z"/>`,
/* 行員端著銀盤，盤子上三枚銅板 */
tray: CLERK(SUIT, `<circle class="w" cx="22" cy="100" r="7"/><circle class="w" cx="98" cy="100" r="7"/><ellipse class="w" cx="60" cy="97" rx="48" ry="8"/><path class="l f" d="M22 97c10 5 66 5 76 0"/><circle class="t" cx="45" cy="85" r="9"/><circle class="t" cx="64" cy="87" r="9"/><circle class="t" cx="81" cy="86" r="8"/><path class="l f" d="M45 81v8M64 83v8M81 82v8M32 76l-5-4M96 76l5-4"/>`)
});
GOLD.push('odd', 'tray');
/* 信封上的郵票和郵戳 */
const POST = `<svg class="art gold" viewBox="0 0 108 74"><path class="t" d="M44 4${'q3 4 6 0'.repeat(10)}v${''}0${'q-4 3 0 6'.repeat(11)}${'q-3-4-6 0'.repeat(10)}${'q4-3 0-6'.repeat(11)}z"/><path class="w" d="M50 11h48v52H50z"/><svg x="53" y="12" width="42" height="42" viewBox="0 0 120 120">${ART.air}</svg><text class="n x" x="74" y="61" text-anchor="middle" font-family="Gothic" font-size="11">100</text><circle class="l" cx="30" cy="36" r="24"/><circle class="l f" cx="30" cy="36" r="18"/><text class="n x" x="30" y="34" text-anchor="middle" font-family="Gothic" font-size="11">KEEP THE</text><text class="n x" x="30" y="46" text-anchor="middle" font-family="Gothic" font-size="11">CHANGE</text><path class="l f" d="M56 26c6-4 10 4 16 0s10 4 16 0 10 4 14 0M58 36c6-4 10 4 14 0s10 4 16 0 10 4 14 0M56 46c6-4 10 4 16 0s10 4 16 0 10 4 14 0"/></svg>`;
