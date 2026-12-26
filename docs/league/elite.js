function mountElite(i, host, win) {
  "use strict";
  host.replaceChildren();
  let solved = false;
  function finish(message) {
    if (solved) return;
    solved = true;
    win(message);
  }
  function add(tag, className, text, parent = host) {
    const node = host.ownerDocument.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    parent.appendChild(node);
    return node;
  }
  function button(parent, text, onClick, soft = false) {
    const btn = add("button", soft ? "soft" : "", text, parent);
    btn.type = "button";
    btn.addEventListener("click", () => {
      if (!solved) onClick();
    });
    return btn;
  }
  function board() { return add("div", "board"); }
  function choices() { return add("div", "choices"); }
  function feedback() {
    const box = add("div", "feedback");
    box.setAttribute("role", "status");
    return box;
  }
  function ask(text) { add("p", "ask", text); }
  function resetButtons(undo, reset) {
    const row = choices();
    button(row, "撤销", undo, true);
    button(row, "重置", reset, true);
  }

  if (i === 8) {
    ask("“显然，这五支粉笔能分成数字和相等的两组。”每支只能用一次，不能折断。点数字把粉笔移到另一边，也可以质疑这句话。");
    const values = [1, 2, 3, 4, 5];
    const left = new Set();
    const leftView = board();
    const rightView = board();
    const numbers = choices();
    const actions = choices();
    const reasons = add("div", "");
    const message = feedback();
    const sum = list => list.reduce((a, b) => a + b, 0);
    const describe = list => list.length ? list.join("＋") + " ＝ " + sum(list) : "空";
    const keys = values.map(n => button(numbers, String(n), () => {
      if (left.has(n)) left.delete(n);
      else left.add(n);
      draw();
    }));
    function draw() {
      const first = values.filter(n => left.has(n));
      const second = values.filter(n => !left.has(n));
      leftView.textContent = "左组　" + describe(first);
      rightView.textContent = "右组　" + describe(second);
      keys.forEach((key, idx) => key.setAttribute("aria-pressed", String(left.has(values[idx]))));
      reasons.hidden = true;
      message.textContent = "";
    }
    button(actions, "验算", () => {
      const n = sum([...left]);
      message.textContent = "两组相差 " + Math.abs(15 - 2 * n) + "。移动一支粉笔，差值会改变一个偶数。";
    });
    button(actions, "提出异议", () => {
      reasons.hidden = false;
      message.textContent = "证毕貂递来粉笔。你的理由是？";
    });
    button(actions, "重置", () => { left.clear(); draw(); }, true);
    const reasonRow = add("div", "choices", "", reasons);
    button(reasonRow, "支数是奇数", () => {
      message.textContent = "支数不同也能等和。比如 1＋2 和 3，三支就够。";
    });
    button(reasonRow, "总和是奇数", () => {
      finish("五个数字的和是 15。两组若等和，总和必为偶数。证毕貂擦掉了“显然”。");
    });
    draw();
    return;
  }

  if (i === 9) {
    ask("单摆每拍走一格，到端点就折返。观察前三拍，依次预报第 5、8、14 拍的位置。");
    board().textContent = "第 0 拍 左　→　第 1 拍 中　→　第 2 拍 右";
    const beats = [5, 8, 14];
    const cycle = ["左", "中", "右", "中"];
    const picks = [];
    const display = board();
    const row = choices();
    function render() {
      display.textContent = beats.map((beat, k) => beat + " 拍 " + (picks[k] || "？")).join("　");
      message.textContent = picks.length < beats.length ? "请选择第 " + beats[picks.length] + " 拍的位置。" : "预报填好了，可以提交或撤销。";
      options.forEach(btn => { btn.disabled = picks.length === beats.length; });
    }
    const options = ["左", "中", "右"].map(pos => button(row, pos, () => {
      if (picks.length < beats.length) picks.push(pos);
      render();
    }));
    button(choices(), "提交预报", () => {
      if (picks.length < beats.length) {
        message.textContent = "还差 " + (beats.length - picks.length) + " 拍。请继续选位置。";
        return;
      }
      const wrong = beats.findIndex((t, k) => cycle[t % 4] !== picks[k]);
      if (wrong !== -1) {
        picks.length = wrong;
        render();
        message.textContent = "从第 " + beats[wrong] + " 拍重新预报。右端折返后先经过中间，每四拍回到原位。";
        return;
      }
      finish("左、中、右、中，四拍一轮。第 5 拍在中间，第 8 拍在左端，第 14 拍在右端。");
    });
    resetButtons(() => { picks.pop(); render(); }, () => { picks.length = 0; render(); });
    const message = feedback();
    render();
    return;
  }

  if (i === 10) {
    ask("按顺序选两条指令，可以重复。用同一段程序通过两组公开测试和一组隐藏测试。");
    board().textContent = "公开测试　1 → 4　　0 → 2";
    const program = [];
    const display = board();
    const row = choices();
    const ops = ["+1", "×2"];
    function run(x) { return program.reduce((v, op) => op === "+1" ? v + 1 : v * 2, x); }
    function render() {
      display.textContent = "输入 → " + (program[0] || "？") + " → " + (program[1] || "？");
      message.textContent = "";
      options.forEach(btn => { btn.disabled = program.length === 2; });
    }
    const options = ops.map(op => button(row, op, () => {
      if (program.length < 2) program.push(op);
      render();
    }));
    button(choices(), "提交评测", () => {
      if (program.length !== 2) {
        message.textContent = "程序还没写完，需要恰好两条指令。";
        return;
      }
      for (const [x, expected] of [[1, 4], [0, 2], [4, 10]]) {
        const actual = run(x);
        if (actual !== expected) {
          message.textContent = "WA！输入 " + x + "，你的输出是 " + actual + "，应为 " + expected + "。撤销或重置后再试。";
          return;
        }
      }
      finish("AC！先加 1 再乘 2。输入 1、0 分别得到 4、2，隐藏测试 4 也正确输出了 10。");
    });
    resetButtons(() => { program.pop(); render(); }, () => { program.length = 0; render(); });
    const message = feedback();
    render();
    return;
  }

  if (i === 11) {
    ask("四段内跑满 8 格。冲刺耗 2 点体力，顺风跑 3 格，逆风跑 2 格。跟跑总能前进 1 格并恢复 1 点体力，上限 5 点。");
    board().textContent = "第 1、3 段顺风　·　第 2、4 段逆风";
    const history = [];
    const meter = board();
    const track = board();
    const row = choices();
    const sprint = button(row, "冲刺", () => step(true));
    const follow = button(row, "跟跑", () => step(false));
    resetButtons(() => { history.pop(); render(); }, () => { history.length = 0; render(); });
    const message = feedback();
    function step(fast) {
      if (history.length >= 4 || (fast && sprint.disabled)) return;
      history.push(fast);
      render();
    }
    function render() {
      let stamina = 3, distance = 0;
      history.forEach((fast, k) => {
        stamina = fast ? stamina - 2 : Math.min(5, stamina + 1);
        distance += fast ? (k % 2 === 0 ? 3 : 2) : 1;
      });
      const done = history.length === 4;
      sprint.disabled = done || stamina < 2;
      follow.disabled = done;
      meter.textContent = "体力 " + stamina + " / 5　　路程 " + distance + " / 8";
      track.textContent = [0, 1, 2, 3].map(k => k >= history.length ? "·" : history[k] ? "冲" : "跟").join("　→　");
      if (done && distance >= 8) {
        finish("冲刺、跟跑、冲刺、跟跑。两次冲刺都踩在顺风段，正好跑满 8 格，还剩 1 点体力。");
        return;
      }
      if (done) {
        message.textContent = "还差 " + (8 - distance) + " 格。把冲刺留给顺风段，撤销或重置后再跑。";
        return;
      }
      message.textContent = "第 " + (history.length + 1) + " 段" + (history.length % 2 === 0 ? "顺风" : "逆风") + "。" + (stamina < 2 ? "体力不足，跟跑恢复。" : "");
    }
    render();
  }
}
