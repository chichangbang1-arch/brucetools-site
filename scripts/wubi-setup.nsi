; 蓝鲸五笔 Windows 一键安装程序
; 以普通用户身份运行（配置要写进当前用户的 %APPDATA%\Rime），
; 只有安装小狼毫那一步通过 UAC 提权。
Unicode true
SetCompressor /SOLID lzma
!include "MUI2.nsh"
!include "LogicLib.nsh"
!include "FileFunc.nsh"

!define PRODUCT "蓝鲸五笔"
!define VERSION "1.0"
!define WEASEL_SETUP "weasel-0.17.4.0-installer.exe"

Name "${PRODUCT}"
OutFile "bluewhale-wubi-setup.exe"
RequestExecutionLevel user
InstallDir "$APPDATA\Rime"
ShowInstDetails show
BrandingText "brucetools.com"
VIProductVersion "1.0.0.0"
VIAddVersionKey /LANG=2052 "ProductName" "${PRODUCT}"
VIAddVersionKey /LANG=2052 "FileDescription" "${PRODUCT} 安装程序"
VIAddVersionKey /LANG=2052 "FileVersion" "${VERSION}"
VIAddVersionKey /LANG=2052 "ProductVersion" "${VERSION}"
VIAddVersionKey /LANG=2052 "CompanyName" "BruceTools"
VIAddVersionKey /LANG=2052 "LegalCopyright" "brucetools.com"

!define MUI_ICON "icon.ico"
!define MUI_ABORTWARNING

!define MUI_WELCOMEPAGE_TITLE "安装${PRODUCT}"
!define MUI_WELCOMEPAGE_TEXT "86 版五笔，支持五笔拼音混输：会五笔打五笔，忘了拆法直接打拼音。$\r$\n$\r$\n${PRODUCT}运行在开源输入法“小狼毫”上。电脑上没有小狼毫的话，安装程序会一并装好，届时 Windows 会弹出一次管理员确认框。$\r$\n$\r$\n安装过程不联网。点“下一步”继续。"
!insertmacro MUI_PAGE_WELCOME

!define MUI_PAGE_HEADER_TEXT "开源组件说明"
!define MUI_PAGE_HEADER_SUBTEXT "${PRODUCT}用到的开源项目，以及安装程序会做的事"
!define MUI_LICENSEPAGE_TEXT_TOP "按 Page Down 可以看完整内容。"
!define MUI_LICENSEPAGE_TEXT_BOTTOM "点“继续”进入下一步。"
!define MUI_LICENSEPAGE_BUTTON "继续"
!insertmacro MUI_PAGE_LICENSE "credits.txt"

Var WDIR
; 小狼毫的安装位置：只有电脑上还没有小狼毫时才显示这一页
!define MUI_PAGE_HEADER_TEXT "小狼毫装在哪里"
!define MUI_PAGE_HEADER_SUBTEXT "一般不用改；不想装在 C 盘的话，可以换一个位置"
!define MUI_DIRECTORYPAGE_TEXT_TOP "电脑上还没有小狼毫，安装程序会把它装到下面的文件夹（占用约 60 MB）。$\r$\n$\r$\n要换位置，点“浏览”或直接修改路径。五笔配置本身固定放在你的用户文件夹里，和这里无关。"
!define MUI_DIRECTORYPAGE_TEXT_DESTINATION "小狼毫安装位置"
!define MUI_DIRECTORYPAGE_VARIABLE $WDIR
!define MUI_PAGE_CUSTOMFUNCTION_PRE DirPagePre
!insertmacro MUI_PAGE_DIRECTORY

!insertmacro MUI_PAGE_INSTFILES

!define MUI_FINISHPAGE_TITLE "${PRODUCT}装好了"
!define MUI_FINISHPAGE_TEXT "接下来：$\r$\n$\r$\n1. 按 Win + 空格，切换到“小狼毫”。$\r$\n2. 打 wqvb 再按空格，出现“你好”就对了。$\r$\n3. 忘了怎么拆字时，直接打拼音。$\r$\n$\r$\n打出来是大写字母的话，把键盘的 Caps Lock 关掉。$\r$\n个别已经打开的程序里切不到小狼毫，把那个程序关掉重开即可。"
!define MUI_FINISHPAGE_LINK "安装教程和常见问题：brucetools.com/wubi"
!define MUI_FINISHPAGE_LINK_LOCATION "https://brucetools.com/wubi/"
!insertmacro MUI_PAGE_FINISH

!insertmacro MUI_LANGUAGE "SimpChinese"

Var WROOT
Var WDEFAULT

Function .onInit
  StrCpy $WDEFAULT "$PROGRAMFILES64\Rime"
  StrCpy $WDIR $WDEFAULT
FunctionEnd

Function DirPagePre
  Call FindWeasel
  ${If} $WROOT != ""
    Abort
  ${EndIf}
FunctionEnd
Var UDIR
Var BK
Var BACKED

; 在注册表里找小狼毫的程序目录，找到则 $WROOT 非空
Function FindWeasel
  StrCpy $WROOT ""
  SetRegView 32
  ReadRegStr $0 HKLM "Software\Rime\Weasel" "WeaselRoot"
  ${If} $0 != ""
  ${AndIf} ${FileExists} "$0\WeaselDeployer.exe"
    StrCpy $WROOT $0
  ${EndIf}
  ${If} $WROOT == ""
    SetRegView 64
    ReadRegStr $0 HKLM "Software\Rime\Weasel" "WeaselRoot"
    ${If} $0 != ""
    ${AndIf} ${FileExists} "$0\WeaselDeployer.exe"
      StrCpy $WROOT $0
    ${EndIf}
    SetRegView 32
  ${EndIf}
FunctionEnd

; 备份用户文件夹里的同名文件：栈顶传入文件名
Function BackupOne
  Pop $1
  ${If} ${FileExists} "$UDIR\$1"
    CreateDirectory "$BK"
    CopyFiles /SILENT "$UDIR\$1" "$BK"
    StrCpy $BACKED "1"
  ${EndIf}
FunctionEnd

Section "Install"
  ; ---- 1. 小狼毫 ----
  Call FindWeasel
  ${If} $WROOT == ""
    DetailPrint "没有检测到小狼毫，开始安装（请在弹出的确认框里点“是”）…"
    InitPluginsDir
    SetOutPath "$PLUGINSDIR"
    File "vendor\${WEASEL_SETUP}"
    ; 小狼毫安装程序需要管理员权限，用 ShellExecute 触发 UAC；/S 为静默安装、简化字
    ; 去掉路径末尾的反斜杠
    StrCpy $0 $WDIR "" -1
    ${If} $0 == "\"
      StrCpy $WDIR $WDIR -1
    ${EndIf}
    ${If} $WDIR == $WDEFAULT
      ExecShellWait "open" "$PLUGINSDIR\${WEASEL_SETUP}" "/S"
    ${Else}
      ; 小狼毫静默安装时只认注册表里的 InstallDir，所以换位置要先以管理员身份写入这个值
      ExecShellWait "runas" "$SYSDIR\cmd.exe" '/c reg add "HKLM\SOFTWARE\Rime\Weasel" /v InstallDir /t REG_SZ /d "$WDIR" /f /reg:32 && "$PLUGINSDIR\${WEASEL_SETUP}" /S' SW_HIDE
    ${EndIf}
    Sleep 1500
    Call FindWeasel
    ${If} $WROOT == ""
      DetailPrint "小狼毫没有装上。"
      MessageBox MB_ICONEXCLAMATION|MB_OK "小狼毫没有装上，可能是在管理员确认框里点了“否”。$\r$\n$\r$\n重新运行本安装程序，并在确认框里点“是”即可。"
      Abort "安装已中止：小狼毫没有装上。"
    ${EndIf}
    DetailPrint "小狼毫已安装：$WROOT"
  ${Else}
    DetailPrint "已检测到小狼毫：$WROOT"
  ${EndIf}

  ; ---- 2. 五笔配置 ----
  StrCpy $UDIR "$APPDATA\Rime"
  ReadRegStr $0 HKCU "Software\Rime\Weasel" "RimeUserDir"
  ${If} $0 != ""
    StrCpy $UDIR $0
  ${EndIf}
  CreateDirectory "$UDIR"

  ${GetTime} "" "L" $2 $3 $4 $5 $6 $7 $8
  StrCpy $BK "$UDIR\backup-$4$3$2-$6$7$8"
  StrCpy $BACKED "0"
  Push "default.custom.yaml"
  Call BackupOne
  Push "wubi86.dict.yaml"
  Call BackupOne
  Push "wubi86.schema.yaml"
  Call BackupOne
  Push "wubi_pinyin.schema.yaml"
  Call BackupOne
  Push "pinyin_simp.dict.yaml"
  Call BackupOne
  Push "pinyin_simp.schema.yaml"
  Call BackupOne
  ${If} $BACKED == "1"
    DetailPrint "已备份原有同名配置到：$BK"
  ${EndIf}

  SetOutPath "$UDIR"
  SetOverwrite on
  File "config\default.custom.yaml"
  File "config\wubi86.dict.yaml"
  File "config\wubi86.schema.yaml"
  File "config\wubi_pinyin.schema.yaml"
  File "config\pinyin_simp.dict.yaml"
  File "config\pinyin_simp.schema.yaml"
  DetailPrint "五笔配置已放入：$UDIR"

  SetOutPath "$UDIR\bluewhale-wubi"
  File "README.txt"
  SetOutPath "$UDIR\bluewhale-wubi\licenses"
  File /r "licenses\*.*"

  ; ---- 3. 重新部署 ----
  ; 部署程序要求命令行参数一字不差是 /deploy，否则会弹出设置窗口
  SetOutPath "$UDIR"
  DetailPrint "正在让小狼毫重新部署，编译码表约需 10 到 30 秒…"
  ExecWait '"$WROOT\WeaselDeployer.exe" /deploy'
  ${If} ${FileExists} "$UDIR\build\wubi86.table.bin"
    DetailPrint "部署完成。"
  ${Else}
    DetailPrint "自动部署可能没有成功。"
    MessageBox MB_ICONINFORMATION|MB_OK "配置已经放好，但自动部署可能没有成功。$\r$\n$\r$\n请点开始菜单 → 小狼毫输入法 → 【小狼毫】重新部署，等半分钟再试。"
  ${EndIf}
SectionEnd
