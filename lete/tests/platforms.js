;(currentOnly = false) => {
  let result = [],
    hooks = 0
  function go(k, n = 1) {
    for (let i = 0; i < n; i++) {
      for (const a of Object.keys(keys)) if (!k.includes(a)) keys[a] = false
      for (const a of k) if (!keys[a] && scene === 'play') tap(a)
      update()
      pressed = {}
      if (p.rope?.age === 6) hooks++
    }
  }
  function walk(x, k = 'dj') {
    for (let j = 0; j < 320 && scene === 'play' && p.x < x; j++) go(k)
    draw()
  }
  function jump(x, to, dbl = false, dash = false) {
    walk(x)
    go('djw', 19)
    if (dbl) {
      go('dj', 2)
      go('djw', 13)
    }
    if (dash) go('djk', 10)
    walk(to, 'dj')
  }
  function hook(x, z) {
    walk(x)
    go('dje')
    walk(z)
  }
  function save() {
    result.push({ scene, echoes: trial.gems.size, hp: p.hp, stage: trial.index, hooks })
    hooks = 0
  }
  if (!currentOnly || trial.index === 0) {
    if (!currentOnly) beginTrial(0)
    go('dl')
    jump(512, 910, true)
    walk(1320)
    hook(1334, 2540)
    jump(2650, 2965)
    jump(2985, 3250)
    jump(3280, 3510)
    hook(3540, 4360)
    save()
  }
  if (!currentOnly || trial.index === 2) {
    if (!currentOnly) beginTrial(2)
    go('dl')
    jump(383, 796, true)
    walk(806)
    jump(810, 1140)
    jump(1170, 1550, true)
    jump(1570, 2060)
    jump(2150, 2480, true)
    jump(2500, 2920, true)
    jump(2940, 3290)
    hook(3290, 4520)
    save()
  }
  if (!currentOnly || trial.index === 4) {
    if (!currentOnly) beginTrial(4)
    go('dl')
    hook(386, 1350)
    hook(1350, 2220)
    go('dl')
    walk(2490)
    jump(2560, 2895, true)
    jump(3010, 3420, true)
    hook(3560, 4740)
    save()
  }
  return result
}
