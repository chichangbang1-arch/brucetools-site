; 蓝鲸 PDF 工具箱 Windows 桌面版安装程序
; 桌面版 = 用 Edge（或 Chrome）的“应用窗口”模式打开 brucetools.com/pdf/，页面自带离线缓存。
; 只写当前用户的目录和注册表，不需要管理员权限。
Unicode true
SetCompressor /SOLID lzma
!include "MUI2.nsh"
!include "LogicLib.nsh"

!define PRODUCT "蓝鲸 PDF 工具箱"
!define VERSION "1.0"
!define APP_URL "https://brucetools.com/pdf/?source=app"
!define UNINST_KEY "Software\Microsoft\Windows\CurrentVersion\Uninstall\BlueWhalePDF"

Name "${PRODUCT}"
OutFile "bluewhale-pdf-setup.exe"
RequestExecutionLevel user
ManifestDPIAware true
InstallDir "$LOCALAPPDATA\BlueWhalePDF"
ShowInstDetails nevershow
BrandingText "brucetools.com"
VIProductVersion "1.0.0.0"
VIAddVersionKey /LANG=2052 "ProductName" "${PRODUCT}"
VIAddVersionKey /LANG=2052 "FileDescription" "${PRODUCT} 安装程序"
VIAddVersionKey /LANG=2052 "FileVersion" "${VERSION}"
VIAddVersionKey /LANG=2052 "ProductVersion" "${VERSION}"
VIAddVersionKey /LANG=2052 "CompanyName" "BruceTools"
VIAddVersionKey /LANG=2052 "LegalCopyright" "brucetools.com"

!define MUI_ICON "icon.ico"
!define MUI_UNICON "icon.ico"
!define MUI_WELCOMEFINISHPAGE_BITMAP "side.bmp"
!define MUI_UNWELCOMEFINISHPAGE_BITMAP "side.bmp"
!define MUI_HEADERIMAGE
!define MUI_HEADERIMAGE_RIGHT
!define MUI_HEADERIMAGE_BITMAP "header.bmp"
!define MUI_HEADERIMAGE_UNBITMAP "header.bmp"

!define MUI_WELCOMEPAGE_TITLE "安装${PRODUCT}"
!define MUI_WELCOMEPAGE_TEXT "合并、拆分、压缩、转图片、解除密码、加水印。文件只在这台电脑上处理，不会上传。$\r$\n$\r$\n安装后桌面和开始菜单里会多一个“${PRODUCT}”图标，点开是一个独立窗口。$\r$\n$\r$\n第一次打开需要联网，把程序下载到本机；之后断网也能用，并且会自动保持最新。$\r$\n$\r$\n点“安装”继续。"
!define MUI_WELCOMEPAGE_BUTTON "安装"
!insertmacro MUI_PAGE_WELCOME
!insertmacro MUI_PAGE_INSTFILES

!define MUI_FINISHPAGE_TITLE "${PRODUCT}装好了"
!define MUI_FINISHPAGE_TEXT "以后从桌面或开始菜单的“${PRODUCT}”图标打开。$\r$\n$\r$\n处理完的文件会保存到“下载”文件夹。"
!define MUI_FINISHPAGE_RUN
!define MUI_FINISHPAGE_RUN_TEXT "现在就打开${PRODUCT}"
!define MUI_FINISHPAGE_RUN_FUNCTION LaunchApp
!insertmacro MUI_PAGE_FINISH

!define MUI_PAGE_HEADER_TEXT "卸载${PRODUCT}"
!define MUI_PAGE_HEADER_SUBTEXT "移除桌面和开始菜单里的图标"
!define MUI_UNCONFIRMPAGE_TEXT_TOP "将移除${PRODUCT}的图标和安装目录。你处理过的 PDF 文件不受影响。"
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES

!insertmacro MUI_LANGUAGE "SimpChinese"
SetFont /LANG=${LANG_SIMPCHINESE} "Microsoft YaHei UI" 9

Var BROWSER

; 依次找 Edge、Chrome；都没有则 $BROWSER 为空
Function FindBrowser
  StrCpy $BROWSER ""
  SetRegView 64
  ReadRegStr $0 HKLM "SOFTWARE\Microsoft\Windows\CurrentVersion\App Paths\msedge.exe" ""
  SetRegView 32
  ${If} $0 == ""
    ReadRegStr $0 HKLM "SOFTWARE\Microsoft\Windows\CurrentVersion\App Paths\msedge.exe" ""
  ${EndIf}
  ${If} $0 != ""
  ${AndIf} ${FileExists} "$0"
    StrCpy $BROWSER $0
    Return
  ${EndIf}
  ${If} ${FileExists} "$PROGRAMFILES32\Microsoft\Edge\Application\msedge.exe"
    StrCpy $BROWSER "$PROGRAMFILES32\Microsoft\Edge\Application\msedge.exe"
    Return
  ${EndIf}
  ${If} ${FileExists} "$PROGRAMFILES64\Microsoft\Edge\Application\msedge.exe"
    StrCpy $BROWSER "$PROGRAMFILES64\Microsoft\Edge\Application\msedge.exe"
    Return
  ${EndIf}
  SetRegView 64
  ReadRegStr $0 HKLM "SOFTWARE\Microsoft\Windows\CurrentVersion\App Paths\chrome.exe" ""
  SetRegView 32
  ${If} $0 == ""
    ReadRegStr $0 HKLM "SOFTWARE\Microsoft\Windows\CurrentVersion\App Paths\chrome.exe" ""
  ${EndIf}
  ${If} $0 == ""
    ReadRegStr $0 HKCU "SOFTWARE\Microsoft\Windows\CurrentVersion\App Paths\chrome.exe" ""
  ${EndIf}
  ${If} $0 != ""
  ${AndIf} ${FileExists} "$0"
    StrCpy $BROWSER $0
  ${EndIf}
FunctionEnd

Function LaunchApp
  ExecShell "open" "$SMPROGRAMS\${PRODUCT}.lnk"
FunctionEnd

Section "Install"
  SetOutPath "$INSTDIR"
  File "icon.ico"
  Call FindBrowser
  ${If} $BROWSER != ""
    CreateShortCut "$SMPROGRAMS\${PRODUCT}.lnk" "$BROWSER" '--app="${APP_URL}"' "$INSTDIR\icon.ico" 0
    CreateShortCut "$DESKTOP\${PRODUCT}.lnk" "$BROWSER" '--app="${APP_URL}"' "$INSTDIR\icon.ico" 0
  ${Else}
    ; 没有 Edge 也没有 Chrome：退回到用默认浏览器打开
    CreateShortCut "$SMPROGRAMS\${PRODUCT}.lnk" "$WINDIR\explorer.exe" '"${APP_URL}"' "$INSTDIR\icon.ico" 0
    CreateShortCut "$DESKTOP\${PRODUCT}.lnk" "$WINDIR\explorer.exe" '"${APP_URL}"' "$INSTDIR\icon.ico" 0
  ${EndIf}
  WriteUninstaller "$INSTDIR\uninstall.exe"
  WriteRegStr HKCU "${UNINST_KEY}" "DisplayName" "${PRODUCT}"
  WriteRegStr HKCU "${UNINST_KEY}" "DisplayVersion" "${VERSION}"
  WriteRegStr HKCU "${UNINST_KEY}" "Publisher" "BruceTools"
  WriteRegStr HKCU "${UNINST_KEY}" "URLInfoAbout" "https://brucetools.com/pdf/"
  WriteRegStr HKCU "${UNINST_KEY}" "DisplayIcon" "$INSTDIR\icon.ico"
  WriteRegStr HKCU "${UNINST_KEY}" "UninstallString" '"$INSTDIR\uninstall.exe"'
  WriteRegStr HKCU "${UNINST_KEY}" "InstallLocation" "$INSTDIR"
  WriteRegDWORD HKCU "${UNINST_KEY}" "NoModify" 1
  WriteRegDWORD HKCU "${UNINST_KEY}" "NoRepair" 1
  WriteRegDWORD HKCU "${UNINST_KEY}" "EstimatedSize" 400
SectionEnd

Section "Uninstall"
  Delete "$SMPROGRAMS\${PRODUCT}.lnk"
  Delete "$DESKTOP\${PRODUCT}.lnk"
  Delete "$INSTDIR\icon.ico"
  Delete "$INSTDIR\uninstall.exe"
  RMDir "$INSTDIR"
  DeleteRegKey HKCU "${UNINST_KEY}"
SectionEnd
