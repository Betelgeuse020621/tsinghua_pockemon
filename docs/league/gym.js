function mountGym(i, host, win) {
  const doc = host.ownerDocument;
  const steps = [];
  let picked = null;
  let finished = false;
  let draw;

  const notice = doc.createElement('div');
  notice.className = 'feedback';
  notice.setAttribute('role', 'status');
  notice.setAttribute('aria-atomic', 'true');

  function add(tag, cls, text = '', parent = host) {
    const el = doc.createElement(tag);
    if (cls) el.className = cls;
    el.textContent = text;
    parent.appendChild(el);
    return el;
  }
  function note(text) {
    notice.textContent = text;
  }
  function button(parent, label, action, cls = '') {
    const b = add('button', cls, label, parent);
    b.type = 'button';
    b.addEventListener('click', () => {
      if (!finished && host.contains(b)) action();
    });
    return b;
  }
  function choices(labels, action) {
    const row = add('div', 'choices');
    return labels.map((label, k) => button(row, label, () => action(k)));
  }
  function board(...lines) {
    const box = add('div', 'board');
    lines.forEach((line, index) => {
      if (index) box.appendChild(doc.createElement('br'));
      box.appendChild(doc.createTextNode(line));
    });
  }
  function complete(text) {
    finished = true;
    win(text);
  }
  function render(message = '') {
    host.replaceChildren();
    draw();
    const controls = add('div', 'choices');
    button(controls, '撤销', () => {
      if (picked !== null) picked = null;
      else steps.pop();
      render();
    }, 'soft').disabled = picked === null && steps.length === 0;
    button(controls, '重来', () => {
      steps.length = 0;
      picked = null;
      render('本馆机关已重置。');
    }, 'soft');
    host.appendChild(notice);
    note(message);
  }

  // 每题按当前进度取出题面。答错只给线索，之前的正确选择继续保留。
  function rounds(question, tasks, solution) {
    draw = () => {
      const n = steps.length;
      const task = tasks[n];
      add('p', 'ask', question);
      const heading = '第 ' + (n + 1) + ' / ' + tasks.length + ' 步　' + task.title;
      board(heading, ...task.lines);
      choices(task.options, k => {
        if (k !== task.correct) {
          note(Array.isArray(task.miss) ? task.miss[k] : task.miss);
          return;
        }
        steps.push(task.options[k]);
        if (steps.length === tasks.length) complete(solution);
        else render(task.pass);
      });
    };
  }

  if (i === 0 || i === 1) {
    const gate = i === 0;
    const labels = gate ? ['1', '2', '3'] : ['A 区', 'B 区', 'C 区'];
    const hints = gate
      ? ['先看门牌，别急着翻校史。', '大拱小拱都算，两侧各有一座。', '名字带“二”，建成的次序可不一定是二。']
      : ['小班讨论只要一间小教室。', '全校大课需要最大的教室。', '中班研讨还有一个合适的区。'];
    draw = () => {
      const n = steps.length;
      const trail = [...steps, ...Array(3 - n).fill('？')].join(' → ');
      add('p', 'ask', gate
        ? '按顺序输入三个数。先看校门名字，再数拱门，最后看它是清华第几座主校门。'
        : '六教连排了三节课。按小班讨论、大课、中班研讨的顺序，依次赶到对应教学区。');
      board(gate ? '二校门是清华最早的主校门，中间一座大拱，两侧各一座小拱。'
        : 'A 区中教室　B 区小教室　C 区大教室', trail);
      choices(labels, k => {
        if (k !== [1, 2, 0][n]) {
          note(hints[n]);
          return;
        }
        steps.push(labels[k]);
        if (steps.length < 3) render(gate ? '咔哒，下一位。' : '签到成功，快去下一节课。');
        else complete(gate ? '密码 231。二校门有三座拱门，却是清华第一座主校门。' : 'B → C → A，小班、大课、中班全勤。雷课堂没能抓到你迟到。');
      });
    };
  } else if (i === 2) {
    const prices = [1, 2, 4];
    const meals = ['米饭 1 元', '青菜 2 元', '鸡腿 4 元'];
    const balance = () => steps.reduce((cash, k, n) => n === 0
      ? Math.floor((cash - prices[k]) / 2) : cash - prices[k], 10);
    draw = () => {
      const cash = balance();
      add('p', 'ask', '饭卡有 10 元，三样各买一份。买完第一份，贡大金鹊就把剩余的钱减半，零头向下取整。');
      board('余额 ' + cash + ' 元　' + (steps.length ? '已经腰斩' : '尚未腰斩'),
        '餐盘　' + (steps.length ? steps.map(k => meals[k].split(' ')[0]).join('、') : '空空如也'));
      const buttons = choices(meals, k => {
        if (cash < prices[k]) {
          note('饭卡余额不足。撤销或重来，试试把大头花在腰斩之前。');
          return;
        }
        steps.push(k);
        if (steps.length === 3) {
          complete('先买 4 元鸡腿，余下 6 元减半成 3 元，正好买齐米饭和青菜。');
          return;
        }
        const need = prices.reduce((sum, price, j) => sum + (steps.includes(j) ? 0 : price), 0);
        const now = balance();
        const info = steps.length === 1 ? '余额从 ' + (cash - prices[k]) + ' 元减到 ' + now + ' 元。' : '';
        render(info + (need > now ? '还需 ' + need + ' 元，得换个点餐顺序。' : '剩下的餐费刚刚好。'));
      });
      steps.forEach(k => { buttons[k].disabled = true; });
    };
  } else if (i === 3) {
    const options = ['下雨天，留客？天留，我不留。', '下雨天，留客天。留我不？留！'];
    rounds('荷塘月鲤只许你动标点。用同一串字，先留客避雨，再婉拒留宿。', [
      { title: '留客', lines: ['下雨天留客天留我不留'], options, correct: 1,
        miss: '客人已经撑伞走了。最后一个“不”应该跟谁站在一起？', pass: '客人坐下了。现在换一种断句。' },
      { title: '送客', lines: ['下雨天留客天留我不留'], options, correct: 0,
        miss: '最后一声“留！”又把人请回来了。试试让“不”紧挨着“留”。' }
    ], '“留我不？留！”是留客，“天留，我不留。”是送客。荷塘月鲤收起了墨笔。');
  } else if (i === 4) {
    const teams = [1, 2, 3, 4];
    const bridges = [2, 3, 5];
    draw = () => {
      const loads = bridges.map(cap => steps.filter(s => s.cap === cap).map(s => s.weight));
      const left = bridges.map((cap, j) => cap - loads[j].reduce((n, w) => n + w, 0));
      add('p', 'ask', '四支车队同时过万泉河。先选一支车队，再选一座桥。车队不能拆分，每座桥都不能超载。');
      board(...bridges.map((cap, j) => cap + ' 吨桥　' +
        (loads[j].length ? loads[j].join(' + ') + ' 吨' : '空桥') + '　余 ' + left[j] + ' 吨'));
      const buttons = choices(teams.map(w => w + ' 吨车'), k => {
        picked = teams[k] === picked ? null : teams[k];
        render(picked === null ? '已取消选车。' : '选中了 ' + picked + ' 吨车队，请选桥。');
      });
      teams.forEach((w, j) => {
        buttons[j].disabled = steps.some(s => s.weight === w);
        buttons[j].setAttribute('aria-pressed', String(picked === w));
      });
      choices(bridges.map(c => c + ' 吨桥'), j => {
        if (picked === null) {
          note('桥已经就位，先选一支车队。');
          return;
        }
        if (left[j] < picked) {
          note('差 ' + (picked - left[j]) + ' 吨承重。换座桥，或撤销选车后调整前面的安排。');
          return;
        }
        const message = picked + ' 吨车队已在 ' + bridges[j] + ' 吨桥就位。';
        steps.push({weight: picked, cap: bridges[j]});
        left[j] -= picked;
        picked = null;
        if (steps.length === 4) {
          complete('2 吨、3 吨车各走同吨位的桥，1 吨与 4 吨共走 5 吨桥。结构非常河狸！');
          return;
        }
        const largest = Math.max(...teams.filter(w => !steps.some(s => s.weight === w)));
        render(Math.max(...left) < largest ? '余下的桥位放不下 ' + largest + ' 吨车队了。撤销后给大车让位。' : message);
      });
    };
  } else if (i === 5) {
    const dirs = ['东', '南', '西', '北'];
    rounds('行胜晷鸮在大礼堂前转动光源。看光从哪边来，选出晷针的影子指向哪边。', [0, 1, 2].map(k => ({
      title: '光从' + dirs[k] + '边照来', lines: ['北在上，南在下，左西右东。'],
      options: dirs, correct: (k + 2) % 4,
      miss: '面朝光源时，影子就在你的背后。', pass: '影子指向' + dirs[(k + 2) % 4] + '，晷针转到了下一刻。'
    })), '光从东、南、西依次照来，影子依次指向西、北、东。行胜于言。');
  } else if (i === 6) {
    const cards = [75, 100, 150, 175, 250];
    draw = () => {
      const sum = steps.reduce((n, v) => n + v, 0);
      add('p', 'ask', '这场游戏里紫荆操场一圈 475 米。选三张不同的里程牌跑接力，第一棒必须最长，三棒正好跑完一圈。');
      board('第 ' + steps.length + ' / 3 棒　累计 ' + sum + ' 米',
        steps.length ? steps.map(n => n + ' 米').join(' → ') : '跑到 400 米别停，还差 75 米。');
      const buttons = choices(cards.map(n => n + ' 米'), k => {
        if (steps.length === 3) {
          note('三棒已跑完，撤销一棒或重新发令。');
          return;
        }
        const v = cards[k];
        steps.push(v);
        const deficit = 475 - sum - v;
        const firstLongest = steps.every(w => w <= steps[0]);
        if (steps.length === 3 && !deficit && firstLongest) {
          complete(steps.join(' + ') + ' = 475 米。首棒最长，顺利交棒，整圈有效！');
          return;
        }
        const progress = deficit === 75 ? '刚跑到 400 米，还差 75 米！' :
          deficit > 0 ? '还差 ' + deficit + ' 米。' :
          deficit < 0 ? '多跑了 ' + (-deficit) + ' 米。' : '距离正好。';
        if (!firstLongest) render(progress + '第一棒必须最长，试试换个人领跑。');
        else if (steps.length === 3) render(progress + '已经交了三棒，请撤销调整。');
        else render(progress);
      });
      cards.forEach((n, k) => { buttons[k].disabled = steps.includes(n); });
    };
  } else if (i === 7) {
    rounds('主楼广场试飞中。帮引理貂完成进化，再留住准备换下的直博雨燕。', [
      {title: '低空遭遇', lines: ['求真 → 航院　伤害 ×0'], options: ['继续攻击', '撤回攻击', '大喊显然'], correct: 1,
       miss: ['“求真同学不许打飞机！”本场有单向免疫。', '', '引理貂已经擦干净了半块黑板，等你补上省略的部分。'], pass: '成功撤招。黑板上多了一道题。'},
      {title: '飞机为什么能飞？', lines: ['手里有一盒粉笔。'], options: ['补全证明', '写下略证', '让飞机自证'], correct: 0,
       miss: '整盒粉笔还没动。求真这堂课不接受“显然”或“略”。', pass: '最后一根粉笔用完，引理貂进化成了证毕貂。'},
      {title: '塔台收到雷雨预警', lines: ['直博雨燕即将发动「放心低飞」。'], options: ['证毕貂再试', '换上电机', '换上雷系'], correct: 2,
       miss: ['进化也不能绕过求真禁手。', '电机管供电。能开雷课堂的是自动化。', ''], pass: '雷厉风羊上场，签到屏亮了。'},
      {title: '让雨燕留场', lines: ['本馆要求所有飞行员留场答到。'], options: ['雷课堂点名', '等它降落', '批准换人'], correct: 0,
       miss: '让它飞走就抓不到了。试试全班最不想在课前听见的那句话。'}
    ], '撤回攻击，补全证明，换上雷系，用「雷课堂点名」锁住直博雨燕，打出双倍伤害！');
  } else {
    throw new RangeError('道馆编号应为 0 至 7。');
  }
  render();
}
