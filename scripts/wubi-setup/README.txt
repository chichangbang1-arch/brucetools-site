蓝鲸五笔 · Windows 版
======================

这是什么
  86 版五笔 + 五笔拼音混输（会五笔打五笔，忘了拆法直接打拼音）。
  底层是开源输入法“小狼毫”（Rime 的 Windows 版），蓝鲸五笔安装程序
  会在电脑上没有小狼毫时自动装好它，再放入五笔配置。

怎么用
  1. 按 Win + 空格，切换到“小狼毫”
  2. 试打 wqvb 空格 → 你好
  3. 忘了怎么拆字时，直接打拼音

常用按键
  Ctrl + `   切换方案（五笔·拼音 / 纯五笔 86），` 是数字 1 左边的键
  Shift      中英文切换
  重新部署   开始菜单 → 小狼毫输入法 → 【小狼毫】重新部署（改过配置后用）

打出来全是大写字母？
  键盘的 Caps Lock（大写锁定）开着，按一下关掉就行。

安装程序做了什么
  1. 没有检测到小狼毫时，运行随包附带的小狼毫官方安装程序（需要管理员确认）。
  2. 把 6 个 .yaml 配置文件复制到小狼毫的用户文件夹（默认是 %APPDATA%\Rime），
     同名旧文件会先备份到该文件夹下的 backup-日期时间 目录。
  3. 让小狼毫重新部署。
  安装过程不联网。

怎么卸载
  五笔配置：删除用户文件夹里的这 6 个文件，再点“重新部署”：
    default.custom.yaml、wubi86.dict.yaml、wubi86.schema.yaml、
    wubi_pinyin.schema.yaml、pinyin_simp.dict.yaml、pinyin_simp.schema.yaml
  小狼毫：设置 → 应用 → 找到“小狼毫输入法” → 卸载。

来源与许可证
  蓝鲸五笔基于开源项目整理，未修改码表、方案文件和小狼毫程序：
  · 五笔 86 码表与方案：rime-wubi（LGPL v3）  https://github.com/rime/rime-wubi
  · 拼音词库与方案：rime-pinyin-simp（Apache 2.0）  https://github.com/rime/rime-pinyin-simp
  · 输入法程序：小狼毫 Weasel 0.17.4（GPL v3），原样附带官方安装程序
    源代码：https://github.com/rime/weasel
  各项目的 LICENSE 与 AUTHORS 原文见本文件夹下的 licenses。

发布：brucetools.com
