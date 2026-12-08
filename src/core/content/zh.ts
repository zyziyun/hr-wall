// 简体中文版指南、更新日志和隐私页内容，结构、slug 和日期与 en.ts 一致。

import type { Content } from './types';

const guides: Content['guides'] = [
  {
    slug: 'tv-setup',
    title: '把实时心率墙投到场馆电视上',
    description: '笔记本放哪里，HDMI 还是投屏，电视画面怎么调，怎么让屏幕不休眠，以及站在最后一排数字有多大。',
    updated: '2026-12-08',
    body: `
<p>HR Wall 在 Chrome 或 Edge 的标签页里运行。笔记本通过蓝牙接收心率带数据，再把画面送到电视上。下面五件事一次设好，之后每节课点两下就能开始。</p>

<h2>1. 笔记本放在场馆里，别隔着墙</h2>
<p>蓝牙心率带是低功耗无线设备，人体和墙壁对信号的阻挡都很明显。同样的心率带，在场馆前面用得好好的，笔记本一放到后面办公室的架子上就开始掉线。把笔记本放在场地中间附近，高度在胸口或更高，和训练区域之间不要有遮挡。如果学员一走到最远那头，横条就一直显示重连中，先挪笔记本，别急着怀疑心率带。</p>

<h2>2. 能用 HDMI 就用 HDMI，实在不行再投屏</h2>
<p>HDMI 线最稳。投屏也能用，那点延迟影响不大，因为心率带大约每秒才发一次数据。用投屏的话，确认合上盖子后笔记本不会暂停标签页。最省心的做法是开着盖子，插上充电器，接 HDMI。</p>
<p>在 Mac 或 Windows 笔记本上，如果想在笔记本上也看到心率墙，选 <strong>镜像</strong>；也可以选 <strong>扩展</strong>，把窗口拖到电视上。然后在 HR Wall 里按 <kbd>F</kbd> 进入全屏。鼠标三秒不动，按钮就会自动隐藏。</p>

<h2>3. 电视画面调一次就好</h2>
<ul>
  <li>把电视的输入模式设成 <strong>PC</strong> 或 <strong>游戏</strong> 模式。电影模式通常会把画面轻微放大，裁掉时钟和横条的边缘。</li>
  <li>关掉运动补偿，也就是插帧平滑。它会让变化中的数字变糊。</li>
  <li>笔记本输出用电视的原生分辨率，一般是 1920 x 1080 或 3840 x 2160。</li>
</ul>

<h2>4. 让屏幕保持常亮</h2>
<p>上课期间，HR Wall 会请求浏览器保持屏幕常亮。但有些笔记本用电池时，或者碰到电源设置的规则，还是会变暗。插上充电器，把接电源时的显示器睡眠设成永不。如果常亮请求失败，HR Wall 会弹一次提示告诉你。</p>

<h2>5. 站到最后一排检查一遍</h2>
<p>下面是心率墙在 1920 x 1080 屏幕全屏时的字号，在 Chrome 里实测：</p>
<table>
  <thead><tr><th scope="col">屏幕上的内容</th><th scope="col">4 位学员</th><th scope="col">6 位学员</th></tr></thead>
  <tbody>
    <tr><th scope="row">心率</th><td>151 px</td><td>123 px</td></tr>
    <tr><th scope="row">名字</th><td>73 px</td><td>49 px</td></tr>
    <tr><th scope="row">区间和最大心率百分比</th><td>57 px</td><td>39 px</td></tr>
    <tr><th scope="row">Z3 及以上分钟数</th><td>73 px</td><td>53 px</td></tr>
  </tbody>
</table>
<p>一台 55 英寸 16:9 电视宽约 1,218 mm，1920 宽的画面每个像素约 0.63 mm。心率数字的字号是 151 px。系统字体里数字的高度约为字号的 70%，所以数字实际约 105 px 高，也就是 67 mm 左右。学员练到一半抬头看的，就是这个数字。名字和区间标签更小，请站到离屏幕最远的训练位置，确认能看清。看不清的话，换一台更大的电视，或者每块屏幕少放几个人。</p>

<h2>第一节课之前</h2>
<ol>
  <li>在这台笔记本上打开 <a href="/zh/">首页</a>，跑一遍笔记本检测。</li>
  <li>连上你自己的心率带，在场馆每个角落走一圈。</li>
  <li>在电视上跑一分钟 <a href="/app/?demo&lang=zh">演示</a>，检查画面。</li>
</ol>
`,
  },
  {
    slug: 'heart-rate-zones-for-hiit',
    title: 'HIIT 和团课的心率区间',
    description: 'HR Wall 用的五区间模型，最大心率怎么估算，为什么年龄公式对某个人可能不准，以及间歇训练时怎么看心率墙。',
    updated: '2026-12-08',
    body: `
<p>心率区间就是按最大心率的百分比划分的心率范围。有了区间，25 岁和 60 岁的学员心率数字虽然不同，也能按同样的相对强度来练。HR Wall 用的是常见的五区间模型。</p>

<table>
  <thead><tr><th scope="col">区间</th><th scope="col">最大心率百分比</th><th scope="col">一般的体感</th></tr></thead>
  <tbody>
    <tr><th scope="row"><span class="zchip z1">Z1</span> 热身</th><td>50 到 59%</td><td>轻松活动，可以正常聊天</td></tr>
    <tr><th scope="row"><span class="zchip z2">Z2</span> 轻松</th><td>60 到 69%</td><td>平稳，能说完整的句子</td></tr>
    <tr><th scope="row"><span class="zchip z3">Z3</span> 有氧</th><td>70 到 79%</td><td>有点累，只能说短句</td></tr>
    <tr><th scope="row"><span class="zchip z4">Z4</span> 阈值</th><td>80 到 89%</td><td>很吃力，一次只能蹦几个字</td></tr>
    <tr><th scope="row"><span class="zchip z5">Z5</span> 极限</th><td>90% 以上</td><td>全力冲刺，只能撑几秒到一两分钟</td></tr>
  </tbody>
</table>
<p>低于 50% 时横条显示静息。体感这一列只是粗略参考，因人、因体能水平而异，不能当作测试。</p>

<h2>最大心率从哪来</h2>
<p>如果只填了年龄，HR Wall 用 Tanaka 公式估算最大心率：208 减去 0.7 乘以年龄。Tanaka、Monahan 和 Seals 在 2001 年汇总了大量研究，结果发表在 Journal of the American College of Cardiology 上。他们发现这个公式比老的 220 减年龄更接近实测值。</p>
<p>任何年龄公式描述的都是平均水平。落到具体某个人身上，可能偏高也可能偏低，而且偏差可以很大。如果学员最近做过力竭测试或比过赛，知道自己的最大心率，就把实测值填到他的横条里。实测值永远比公式准。</p>
<p>估算不准的信号：有人整组间歇都在 Z5，还能边练边聊天；或者明明已经拼尽全力，却始终上不了 Z3。先问问本人，再调整他的最大心率。</p>

<h2>间歇训练时怎么看心率墙</h2>
<ul>
  <li><strong>心率比用力慢半拍。</strong>高强度组刚开始时，数字要过一会儿才爬上去。20 秒的间歇，峰值可能出现在这组结束之后。短间歇看峰值，别看你喊开始那一刻的数字。</li>
  <li><strong>训练组</strong>在大多数 HIIT 课里目标是 Z4 和 Z5。如果所有人都停在 Z3，说明训练时间太短、休息太长，或者强度不够。</li>
  <li><strong>恢复速度反映体能。</strong>休息时横条从 Z5 回落到 Z3 的速度，通常会随着体能提高而变快。可以连续几周盯同一个会员看。</li>
  <li><strong>进度条上的标记</strong>显示一个人在当前区间里的具体位置。标记在 Z4 最右边，说明再推一把就进 Z5 了。</li>
</ul>

<h2>Z3 及以上分钟数</h2>
<p>每条横条右侧的大数字，是课程计时期间待在 3、4、5 区的分钟数。会员一看就懂，也愿意去刷。课后总结按这个数字排名，并列出每个区间的分钟数。</p>
<p>HR Wall 是训练显示工具，不是医疗器械。区间只是参考，医生没有同意的话，谁都不该硬冲 Z5。</p>
`,
  },
  {
    slug: 'pair-bluetooth-heart-rate-strap',
    title: '在 Chrome 里连不上蓝牙心率带怎么办',
    description: '列表里找不到心率带、连上又掉、刷新后全没了。按症状列出 Polar、Wahoo、Garmin 和 Coospo 心率带在 Chrome 或 Edge 里的解决办法。',
    updated: '2026-12-08',
    body: `
<p>HR Wall 用的是 Web Bluetooth，可以在 Windows、macOS、Linux 和 ChromeOS 上的 Chrome 和 Edge 里使用。Safari 以及 iPhone、iPad 上的所有浏览器都不行。大多数连接问题都是下面五种之一。</p>

<h2>Chrome 的列表里没有这条心率带</h2>
<ol>
  <li><strong>唤醒心率带。</strong>大多数胸带只有在电极片接触到湿润皮肤时才会开机。打湿电极片，戴上，等十秒。</li>
  <li><strong>让其他 app 放开它。</strong>很多心率带同一时间只能连一个蓝牙设备。如果学员手机上开着 Strava、Zwift、Peloton 或品牌自己的 app，心率带可能已经被占用。关掉那个 app，或者关掉手机蓝牙。Polar H10 可以同时连两个，所以通常照样能出现。</li>
  <li><strong>确认它支持蓝牙。</strong>只支持 ANT+ 的心率带永远不会出现在浏览器里。Garmin HRM-Dual 和 HRM-Pro 两种都支持，HR Wall 用的是蓝牙这一路。</li>
  <li><strong>检查笔记本。</strong>蓝牙要打开，Chrome 也要有蓝牙权限。macOS 上到系统设置的隐私与安全性里查看蓝牙权限。在首页跑一遍笔记本检测，看看浏览器报告的状态。</li>
</ol>

<h2>能连上，但一直掉线</h2>
<ul>
  <li><strong>距离和人体遮挡。</strong>把笔记本挪近训练区域，放在胸口高度。参考 <a href="/zh/guides/tv-setup/">电视设置指南</a>。</li>
  <li><strong>接触不良。</strong>如果横条提示检查心率带接触，说明戴着但读不到心跳。打湿电极片，把带子收紧。</li>
  <li><strong>笔记本到上限了。</strong>每块蓝牙芯片能保持的连接数都有限。公开的数据大约在 4 到 7 条之间，可以看 Windows 上的 <a href="https://learn.microsoft.com/en-us/answers/questions/452987/how-many-ble-bonding-connection-are-supported-by-w">Microsoft Q&amp;A</a>、一个 <a href="https://github.com/orgs/espruino/discussions/1966">Espruino 讨论帖</a>，以及 Web Bluetooth 规范里还没关闭的 <a href="https://github.com/WebBluetoothCG/web-bluetooth/issues/342">issue</a>。在 Windows 上，多出来的心率带可能直接停止更新，也不报错。如果出问题的总是最新加的那一条，多半就是摸到这台笔记本的上限了。心率墙上已经有 4 条或更多时，如果新的一条连不上，HR Wall 会提示你。</li>
</ul>
<p>心率带掉线后，HR Wall 会自动重试，间隔越来越长，但不会放弃。大约一分钟没有数据后，横条会显示已断开，你可以点击它立即重试或移除。</p>

<h2>刷新后全没了</h2>
<p>刷新页面后，Chrome 会忘掉这个页面能用哪些心率带，除非开启了记住设备的实验性权限。点添加心率带，逐条重新选择。名字、年龄、体重和最大心率会自动恢复，因为 HR Wall 按心率带把这些信息存在了笔记本上。</p>

<h2>列表里的名字对不上学员</h2>
<p>Chrome 显示的是心率带自己的名字，比如 Polar H10 6A7B8C9D。最后几位印在传感器上。可以把学员名字写在心率带的收纳袋上，或者给横条命名一次，HR Wall 会把这个名字记在这条心率带上。</p>

<h2>各品牌说明</h2>
<table>
  <thead><tr><th scope="col">心率带</th><th scope="col">需要知道的</th></tr></thead>
  <tbody>
    <tr><th scope="row">Polar H9, H10</th><td>标准蓝牙心率协议。Polar 标明 H10 可同时连两路蓝牙，所以手机 app 和 HR Wall 应该能同时读到。</td></tr>
    <tr><th scope="row">Wahoo TICKR</th><td>标准蓝牙心率协议。传感器上的指示灯亮着，说明已经唤醒。</td></tr>
    <tr><th scope="row">Garmin HRM-Dual, HRM-Pro</th><td>选列表里蓝牙的那一项。浏览器看不到 ANT+。</td></tr>
    <tr><th scope="row">Coospo 等平价心率带</th><td>一般都是标准蓝牙心率协议。如果它能通过蓝牙连 Zwift，在这里基本也能用。</td></tr>
  </tbody>
</table>
<p>以上说明依据的是标准蓝牙心率协议和厂商自己的规格。这些心率带都还没有在 HR Wall 上实测过，排课之前请先配对一条试试。</p>
`,
  },
  {
    slug: 'pulses-myzone-alternative',
    title: 'HR Wall、Pulses、Myzone 和 Polar Club 对比',
    description: '面向小型场馆和私教的团体心率显示工具对比：各自需要什么、花多少钱，以及什么情况下不该选 HR Wall。',
    updated: '2026-12-08',
    body: `
<p>这里的每个工具都能把一群人的心率投到屏幕上。区别在于需要什么硬件、能带多少人、谁来付钱。下面的价格是 2026 年 12 月在各家自己的页面上查到的，之后可能会变：<a href="https://www.getpulsesapp.com/pricing">Pulses 价格页</a>、<a href="https://apps.apple.com/us/app/pulses-group-heart-rate/id6504866987">Pulses 的 App Store 页面</a>、<a href="https://www.polar.com/en/club">Polar Club</a> 和 <a href="https://www.myzone.org/">Myzone</a>。</p>

<table class="compare">
  <thead><tr><th scope="col"></th><th scope="col">HR Wall</th><th scope="col">Pulses</th><th scope="col">Myzone</th><th scope="col">Polar Club</th></tr></thead>
  <tbody>
    <tr><th scope="row">运行环境</th><td>笔记本上的 Chrome 或 Edge</td><td>iPhone 或 iPad app</td><td>Myzone app 和场馆主机</td><td>Polar Club iPad app，投屏到大屏</td></tr>
    <tr><th scope="row">心率带</th><td>任何标准蓝牙心率带</td><td>蓝牙心率带</td><td>Myzone 心率带</td><td>Polar 传感器</td></tr>
    <tr><th scope="row">人数</th><td>每台笔记本约 4 到 7 人</td><td>最多 20 人</td><td>整个场馆</td><td>最多 90 人</td></tr>
    <tr><th scope="row">起步价格</th><td>4 人免费，Pro $39 一年</td><td>美国 $149.99 一年</td><td>心率带加场馆费用，按场馆报价</td><td>30 天试用后订阅，注册时显示价格</td></tr>
    <tr><th scope="row">会员 app</th><td>无</td><td>无</td><td>有</td><td>有</td></tr>
    <tr><th scope="row">数据是否离开场馆</th><td>否，只留在笔记本上</td><td>见厂商说明</td><td>是，云端账号</td><td>是，云端账号</td></tr>
  </tbody>
</table>

<h2>适合用 HR Wall 的情况</h2>
<ul>
  <li>你是私教或小工作室，一次带几个学员，已经有一台接着电视的笔记本。</li>
  <li>会员的心率带品牌各不相同，或者你手上有几条便宜的。</li>
  <li>你想这周就试试心率墙，不想签合同、不想注册账号。</li>
</ul>

<h2>选别的更合适的情况</h2>
<ul>
  <li><strong>每天都有 10 人以上的课。</strong>一台笔记本的蓝牙连不了这么多心率带。iPad 上的 Pulses 最多能带 20 人，场馆级系统用的是为大空间设计的 ANT+ 接收器。</li>
  <li><strong>你只有 Apple 设备。</strong>Web Bluetooth 在 iPhone 和 iPad 上用不了。Pulses 就是为这种情况做的。</li>
  <li><strong>你希望会员不上课的时候也能记录训练。</strong>Myzone 和 Polar Club 给每个会员一个 app 和历史记录。HR Wall 有意不做这些。</li>
  <li><strong>学校要按学生出多节课的报告。</strong>Polar 有专门的教育产品。</li>
</ul>

<h2>HR Wall 能做、其他几家做不到的</h2>
<p>它在浏览器标签页里运行，前台那台笔记本上什么都不用装。不同品牌的心率带可以混用。心率数据从不离开笔记本，也没有账号。课后总结是一份 CSV 和一张可以直接发到学员群的图片。</p>
`,
  },
  {
    slug: 'how-the-numbers-work',
    title: 'HR Wall 怎么计算区间、分钟数和卡路里',
    description: '最大心率百分比、心率区间、各区间分钟数和卡路里背后的具体公式，附出处和各自的局限。',
    updated: '2026-12-08',
    body: `
<p>心率墙上的每个数字都是用心率、学员资料和课程计时算出来的，不经过任何服务器。这一页列出具体规则，方便教练给会员解释这些数字。</p>

<h2>心率</h2>
<p>心率带大约每秒发送一次蓝牙心率测量数据，也就是特征值 0x2A37。HR Wall 从中读取 8 位或 16 位心率、皮肤接触标志位、能量字段和 RR 间期。低于 25 或高于 250 bpm 的读数当作噪声丢掉。如果 5 秒没有收到读数，横条显示无信号，而不是停在一个旧数字上。</p>

<h2>最大心率</h2>
<p>横条上填了实测最大心率，就用实测值。否则 HR Wall 用 Tanaka et al. 2001：<code>max = 208 - 0.7 x age</code>，四舍五入。没有年龄时默认 190 bpm，这种情况请补上年龄。</p>

<h2>最大心率百分比和区间</h2>
<p><code>% of max = floor(heart rate / max x 100)</code>。向下取整，是为了让百分比和区间永远对得上：89.6% 显示为 89，仍然在 4 区。各区间分别从 50、60、70、80 和 90% 开始。</p>

<h2>各区间分钟数</h2>
<p>只有课程计时在走的时候才计时。两次读数之间的时间，算到前一次读数所在的区间。间隔超过 5 秒的不计入，所以心率带掉线一分钟，谁也不会白得一分钟。暂停计时或心率带重连后，从头开始接着算。<strong>Z3 及以上分钟数</strong>就是 3、4、5 区的分钟数相加。</p>

<h2>卡路里</h2>
<p>卡路里用的是 Keytel et al., 2005 发表在 Journal of Sports Sciences 上的心率公式。每分钟消耗：</p>
<ul>
  <li>男性：<code>(-55.0969 + 0.6309 x HR + 0.1988 x weight kg + 0.2017 x age) / 4.184</code></li>
  <li>女性：<code>(-20.4022 + 0.4472 x HR - 0.1263 x weight kg + 0.074 x age) / 4.184</code></li>
</ul>
<p>没设性别时，HR Wall 取两个公式的平均值。缺年龄或体重时，按 35 岁、70 kg 计算，横条上的数字前面会加一个 ~，表示是粗略估算。低于 1 区时计为 0，因为这个公式是用运动数据拟合的，用在静息状态会高估。</p>
<p>用心率估算卡路里，落到具体某个人身上可能偏差很大。适合拿同一个会员的这节课和下节课做对比，不要当作测量值。</p>

<h2>平均心率和最高心率</h2>
<p>总结里的平均心率，是对计入的秒数按时间加权的平均值。最高心率是计时期间收到的最高有效读数。</p>

<h2>演示模式</h2>
<p>演示学员是模拟的。演示模式会生成真实格式的 0x2A37 数据包，送进和真实心率带相同的解析器，所以走的是同一条代码路径。演示模式产生的所有内容都标有 DEMO，CSV 和图片也一样。</p>
<p>代码开源在 <a href="https://github.com/zyziyun/hr-wall">GitHub</a> 上。计算逻辑在 <code>src/core/hr/zones.ts</code> 和 <code>src/core/hr/session.ts</code> 里，每条规则都有单元测试。</p>
`,
  },
];

const changelog: Content['changelog'] = [
  {
    date: '2026-12-08',
    title: '支持四种语言，换了一套新配色',
    items: [
      '网站和心率墙现在支持英文、中文、法文和西班牙文。在任意页面顶部切换语言，下次打开会记住。',
      '配色改用 Radix Colors 色阶，用测试检查对比度，所有文字和按钮都符合 WCAG。',
      '心率解析、区间计算和所有文案都移到了一个不含浏览器代码的核心模块里，为以后的 iPhone 和 iPad app 做准备。',
      '跑道会按屏幕大小自动排版：名字太长会缩小字号，不会从单词中间断开，心率数字也不会再压到区间标签上。',
    ],
  },
  {
    date: '2026-12-08',
    title: '为电视重新设计的心率墙',
    items: [
      '新的横条布局：每位学员一行，显示首字母、心率、区间、带标记的 Z1 到 Z5 进度条，以及各区间分钟数。',
      '文字随屏幕缩放。1920 x 1080 屏幕、4 位学员时，心率数字高 151 px，名字高 73 px。',
      '菜单里的排序视图按 Z3 及以上分钟数给横条排序。',
      '课程总结改为每位学员一张卡片，显示区间分钟数、平均心率、最高心率和卡路里，按强度排序。',
      '手机上改为堆叠卡片，每个数字都看得到。',
      '新增五篇指南：电视设置、HIIT 心率区间、连接问题排查、几款工具的对比，以及数字是怎么算的。',
    ],
  },
  {
    date: '2026-12-08',
    title: '首次发布',
    items: [
      '在 Chrome 或 Edge 里连接标准蓝牙心率带，并显示到电视上。',
      '按年龄或实测最大心率划分区间，统计区间分钟数，估算卡路里。',
      '心率带掉线后自动重连。',
      '课后生成 CSV 和总结图。演示模式在所有地方都有标注。',
      '4 位学员以内免费。Pro 增加场馆品牌、历史课程，并且不限人数。',
    ],
  },
];

const privacy = `
    <h2>简单来说</h2>
    <p>心率数据从心率带传到你的浏览器，只留在那台笔记本上。HR Wall 没有账号，也没有任何接收心率、名字或课程数据的服务器。</p>
    <h2>笔记本上存了什么</h2>
    <ul>
      <li>你为每条心率带填写的名字、年龄、体重、性别和最大心率，和心率带的蓝牙 ID、型号名存在一起，下节课会自动带出来。</li>
      <li>你的间歇计时器设置。</li>
      <li>如果你用 Pro，还有 Pro 授权码和场馆品牌设置。</li>
      <li>如果你用 Pro 的历史课程，还有每节课的总结。</li>
    </ul>
    <p>这些都存在浏览器里本站的本地存储中。在 Chrome 或 Edge 里清除网站数据就会删掉。导出的 CSV 和图片是你下载的文件，由你自己保管。</p>
    <h2>蓝牙</h2>
    <p>网站要连接心率带，Chrome 都会先弹出自己的选择框让你确认。HR Wall 只申请心率服务，以及在支持时读取电量。它看不到其他蓝牙设备。</p>
    <h2>统计分析</h2>
    <p>如果开启了统计，本站使用 Plausible，它不用 cookie，也不收集个人数据。它只统计页面浏览量和少数几个事件，比如“开始演示”或“结束课程”，附带学员人数和分钟数。从不包含名字或心率。</p>
    <h2>托管</h2>
    <p>本站托管在 Vercel。和所有网站托管服务一样，Vercel 会保留短期的请求日志，包含 IP 地址和浏览器类型。这些日志里不会有心率或名字，因为页面从不发送这些数据。</p>
    <h2>广告</h2>
    <p>首页有一个广告位，目前是关闭的。如果打开，Google AdSense 可能会在首页设置 cookie 来投放和统计广告，具体见 Google 自己的隐私政策。心率墙页面上永远不会出现广告。</p>
    <h2>付款</h2>
    <p>Pro 通过 PayPal 付款。PayPal 处理付款，并把你的邮箱提供给卖家，以便发送授权码。银行卡信息不会经过 HR Wall。</p>
    <h2>健康数据</h2>
    <p>HR Wall 不是医疗器械。如果你带的是未成年学员，填写名字前请先征得家长或学校同意，也可以考虑只用名或编号。</p>
    <h2>联系方式</h2>
    <p>有问题请在 <a href="https://github.com/zyziyun/hr-wall/issues">GitHub</a> 上提 issue。</p>
`;

export const content: Content = { guides, changelog, privacy, privacyUpdated: '2026-12-08' };
