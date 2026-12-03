import {test} from 'node:test';import assert from 'node:assert/strict';import {classifyBrowser,shouldBlock} from './environment.js';
test('Mi Browser blocked',()=>assert(shouldBlock(classifyBrowser('Android 14 XiaoMi/MiuiBrowser/18.3'))));
test('Xiaomi phone with Edge allowed',()=>assert(!shouldBlock(classifyBrowser('Android 14 Xiaomi 23127PN0CC Chrome/135 EdgA/135'))));
test('Chrome on Xiaomi allowed',()=>assert(!shouldBlock(classifyBrowser('Android Xiaomi Chrome/135'))));
test('override policy',()=>assert(!shouldBlock(classifyBrowser('MiuiBrowser/18'),{blockMi:false})));
