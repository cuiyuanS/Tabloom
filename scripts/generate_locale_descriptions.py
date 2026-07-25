#!/usr/bin/env python3
"""Generate name, short package summary, and full store description for all locales."""

from __future__ import annotations

import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1] / "public" / "_locales"

# ---------------------------------------------------------------------------
# English source (canonical full description provided by product owner)
# ---------------------------------------------------------------------------

EN_NAME = "Tabloom"
EN_ACTION = "Tabloom"
EN_SHORT = (
    "Organize tabs by website, manage multi-window tabs, remove duplicates, "
    "save pages, and capture selected text with highlights."
)

EN_FULL = """Tabloom | Tab Organizer
Tabloom is a Chrome tab management extension for people who work with dozens of tabs. It organizes tabs by website within each browser window and brings tabs from all your windows together in a focused new-tab workspace.
Find pages quickly, remove duplicates, save tabs for later, capture important text, and keep your browser easier to manage.
Core Features
Group tabs by website domain within each Chrome window
View and jump between tabs across multiple browser windows
Detect and remove duplicate web pages
Save pages for later reading with queue and archive views
Optionally organize newly opened tabs automatically; disabled by default
Optionally discard idle tabs using Chrome’s native memory-saving API; disabled by default
Use quick links for Google, Baidu, and custom websites
Display localhost ports to distinguish local development environments
Configure ignored domains, blocked domains, grouping rules, themes, and accent colors
Use the new-tab command center to view grouped tabs, quick links, saved pages, clipboard history, and settings
Switch between English and Simplified Chinese
Selection Clipboard
Select text on ordinary HTTP or HTTPS web pages
Choose a highlighter color from the Tabloom selection palette
Automatically copy and save selected text locally
Restore saved highlights when revisiting the same page using URL, XPath, and text context
Review clipboard history by Today, Yesterday, or specific dates
Delete records, undo deletions, or open the original source page
Re-copy any saved selection with one click
Pin up to five important selections
Add private notes to saved selections
Copy selected text together with the page title and source URL
Export clipboard records as Markdown or JSON
View and manage clipboard history directly from the new-tab homepage
Turn the selection clipboard on or off from the control panel
Highlight restoration is best effort. It may not work if a website substantially changes its content or page structure. The selection clipboard does not run on restricted Chrome pages, input fields, textareas, or editable areas.
Why Install Tabloom?
Tabloom helps reduce the time spent searching through crowded browser windows and manually organizing pages. The new-tab command center gives you one place to review active tabs, saved pages, quick links, clipboard records, and settings.
The selection clipboard is useful for research, development, writing, study, and everyday browsing. Capture a useful passage, highlight it, add a note, pin it, copy it again later, or return to its original page.
All core logic runs locally inside Chrome. Tabloom does not use an external backend and does not send your browsing history, tab titles, URLs, or clipboard records to the developer.
Settings and saved pages use Chrome storage. Clipboard records remain in local browser storage, are limited to 500 records, and are not synchronized through Chrome Sync. Markdown and JSON exports are generated locally in your browser.
Tabloom helps you organize your browsing without giving up control of your personal data."""

# ---------------------------------------------------------------------------
# Per-locale translations: name, short description, full description
# English variants reuse EN_*; others are localized.
# ---------------------------------------------------------------------------

def t(name: str, short: str, full: str, action: str | None = None) -> dict:
    return {
        "name": name,
        "short": short,
        "full": full,
        "action": action if action is not None else name,
    }


ZH_CN_FULL = """页序 | 标签页整理工具
页序是一款面向同时打开大量标签页用户的 Chrome 标签管理扩展。它会在每个浏览器窗口内按网站整理标签页，并在专注的新标签页工作区中汇总你所有窗口的标签。
快速找到页面、去除重复、稍后阅读、捕获重要文本，让浏览器更好管理。
核心功能
在每个 Chrome 窗口内按网站域名分组标签页
跨多个浏览器窗口查看并跳转标签页
检测并去除重复网页
将页面保存到稍后阅读队列与归档视图
可选：自动整理新打开的标签页（默认关闭）
可选：使用 Chrome 原生节省内存 API 丢弃空闲标签页（默认关闭）
使用 Google、百度与自定义网站的快捷链接
显示 localhost 端口，便于区分本地开发环境
配置忽略域名、屏蔽域名、分组规则、主题与强调色
在新标签页指挥中心查看分组标签、快捷链接、已保存页面、剪贴板历史与设置
支持在英语与简体中文之间切换
选区剪贴板
在普通 HTTP 或 HTTPS 网页上选中文本
从页序选区调色板中选择高亮颜色
自动复制并在本地保存选中文本
再次访问同一页面时，基于 URL、XPath 与文本上下文尽力恢复高亮
按今天、昨天或指定日期查看剪贴板历史
删除记录、撤销删除，或打开原始来源页面
一键重新复制任意已保存选区
最多置顶五条重要选区
为已保存选区添加私密备注
复制选中文本时附带页面标题与来源 URL
将剪贴板记录导出为 Markdown 或 JSON
在新标签页主页直接查看与管理剪贴板历史
可在控制面板中开启或关闭选区剪贴板
高亮恢复属于尽力而为：若网站大幅改动内容或页面结构，可能无法恢复。选区剪贴板不会在受限制的 Chrome 页面、输入框、文本域或可编辑区域运行。
为什么安装页序？
页序帮助减少在拥挤浏览器窗口中翻找页面、手动整理标签的时间。新标签页指挥中心把活动标签、已保存页面、快捷链接、剪贴板记录与设置集中到一处。
选区剪贴板适合研究、开发、写作、学习与日常浏览：捕获有用段落、高亮、加备注、置顶、稍后再次复制，或回到原始页面。
所有核心逻辑均在 Chrome 本地运行。页序不使用外部后端，也不会把你的浏览历史、标签标题、URL 或剪贴板记录发送给开发者。
设置与已保存页面使用 Chrome 存储。剪贴板记录保存在本地浏览器存储中，上限 500 条，且不会通过 Chrome 同步。Markdown 与 JSON 导出在本地浏览器中生成。
页序帮助你整理浏览，同时继续掌控个人数据。"""

ZH_TW_FULL = """頁序 | 分頁整理工具
頁序是一款面向同時開啟大量分頁使用者的 Chrome 分頁管理擴充功能。它會在每個瀏覽器視窗內依網站整理分頁，並在專注的新分頁工作區中彙整你所有視窗的分頁。
快速找到頁面、移除重複、稍後閱讀、擷取重要文字，讓瀏覽器更好管理。
核心功能
在每個 Chrome 視窗內依網站網域分組分頁
跨多個瀏覽器視窗檢視並跳轉分頁
偵測並移除重複網頁
將頁面儲存到稍後閱讀佇列與封存檢視
可選：自動整理新開啟的分頁（預設關閉）
可選：使用 Chrome 原生節省記憶體 API 捨棄閒置分頁（預設關閉）
使用 Google、百度與自訂網站的快速連結
顯示 localhost 連接埠，方便區分本機開發環境
設定忽略網域、封鎖網域、分組規則、主題與強調色
在新分頁指揮中心檢視分組分頁、快速連結、已儲存頁面、剪貼簿歷史與設定
支援在英語與簡體中文之間切換
選取剪貼簿
在一般 HTTP 或 HTTPS 網頁上選取文字
從頁序選取調色盤中選擇螢光筆顏色
自動複製並在本機儲存選取文字
再次造訪同一頁面時，依 URL、XPath 與文字上下文盡力還原螢光標註
依今天、昨天或指定日期檢視剪貼簿歷史
刪除紀錄、復原刪除，或開啟原始來源頁面
一鍵重新複製任意已儲存選取內容
最多釘選五則重要選取
為已儲存選取新增私人備註
複製選取文字時一併附上頁面標題與來源 URL
將剪貼簿紀錄匯出為 Markdown 或 JSON
在新分頁首頁直接檢視與管理剪貼簿歷史
可在控制台開啟或關閉選取剪貼簿
螢光還原屬於盡力而為：若網站大幅變更內容或頁面結構，可能無法還原。選取剪貼簿不會在受限制的 Chrome 頁面、輸入欄位、文字區域或可編輯區域執行。
為什麼安裝頁序？
頁序協助減少在擁擠瀏覽器視窗中翻找頁面、手動整理分頁的時間。新分頁指揮中心把使用中分頁、已儲存頁面、快速連結、剪貼簿紀錄與設定集中到一處。
選取剪貼簿適合研究、開發、寫作、學習與日常瀏覽：擷取有用段落、螢光標註、加備註、釘選、稍後再次複製，或回到原始頁面。
所有核心邏輯均在 Chrome 本機執行。頁序不使用外部後端，也不會把你的瀏覽紀錄、分頁標題、URL 或剪貼簿紀錄傳送給開發者。
設定與已儲存頁面使用 Chrome 儲存空間。剪貼簿紀錄保存在本機瀏覽器儲存中，上限 500 筆，且不會透過 Chrome 同步。Markdown 與 JSON 匯出在本機瀏覽器中產生。
頁序協助你整理瀏覽，同時繼續掌控個人資料。"""

JA_FULL = """Tabloom | タブ整理ツール
Tabloom は、多数のタブを扱う人向けの Chrome タブ管理拡張機能です。各ブラウザウィンドウ内でサイトごとにタブを整理し、すべてのウィンドウのタブを集中できる新しいタブのワークスペースにまとめます。
ページをすばやく見つけ、重複を削除し、あとで読むために保存し、重要なテキストを取り込み、ブラウザをより管理しやすくします。
主な機能
各 Chrome ウィンドウ内でウェブサイトのドメインごとにタブをグループ化
複数のブラウザウィンドウ間でタブを表示・移動
重複するウェブページを検出して削除
キューとアーカイブ表示でページをあとで読むために保存
オプション：新しく開いたタブを自動整理（既定はオフ）
オプション：Chrome 標準のメモリ節約 API でアイドルタブを破棄（既定はオフ）
Google、Baidu、カスタムサイトへのクイックリンク
localhost のポートを表示してローカル開発環境を区別
無視ドメイン、ブロックドメイン、グループ化ルール、テーマ、アクセントカラーを設定
新しいタブのコマンドセンターでグループ化タブ、クイックリンク、保存ページ、クリップボード履歴、設定を表示
英語と簡体字中国語を切り替え
選択クリップボード
通常の HTTP / HTTPS ページでテキストを選択
Tabloom の選択パレットからハイライト色を選択
選択テキストを自動でコピーし、ローカルに保存
同じページを再訪問したとき、URL・XPath・テキスト文脈でハイライトを復元
今日・昨日・特定の日付でクリップボード履歴を確認
記録の削除、削除の取り消し、元のページを開く
保存した選択をワンクリックで再コピー
重要な選択を最大 5 件ピン留め
保存した選択にプライベートメモを追加
選択テキストをページタイトルとソース URL と一緒にコピー
クリップボード記録を Markdown または JSON でエクスポート
新しいタブのホームページからクリップボード履歴を表示・管理
コントロールパネルで選択クリップボードのオン/オフ
ハイライト復元はベストエフォートです。サイトの内容や構造が大きく変わると動作しない場合があります。選択クリップボードは制限された Chrome ページ、入力欄、テキストエリア、編集可能領域では動作しません。
Tabloom を入れる理由
混雑したブラウザウィンドウを探し回ったり、手動でページを整理する時間を減らせます。新しいタブのコマンドセンターで、アクティブなタブ、保存ページ、クイックリンク、クリップボード記録、設定を一か所で確認できます。
選択クリップボードは調査、開発、執筆、学習、日常のブラウジングに便利です。有用な一節を取り込み、ハイライトし、メモを付け、ピン留めし、後で再コピーしたり、元のページに戻れます。
コアロジックはすべて Chrome 内でローカルに動作します。Tabloom は外部バックエンドを使わず、閲覧履歴、タブタイトル、URL、クリップボード記録を開発者に送信しません。
設定と保存ページは Chrome ストレージを使用します。クリップボード記録はローカルブラウザストレージに残り、上限 500 件で、Chrome 同期では同期されません。Markdown / JSON エクスポートはブラウザ内で生成されます。
Tabloom は個人データの主導権を手放さずにブラウジングを整理します。"""

KO_FULL = """Tabloom | 탭 정리 도구
Tabloom은 수십 개의 탭을 다루는 사용자를 위한 Chrome 탭 관리 확장 프로그램입니다. 각 브라우저 창 안에서 웹사이트별로 탭을 정리하고, 모든 창의 탭을 집중된 새 탭 작업 공간에 모읍니다.
페이지를 빠르게 찾고, 중복을 제거하고, 나중에 볼 페이지를 저장하고, 중요한 텍스트를 캡처하며, 브라우저를 더 쉽게 관리하세요.
핵심 기능
각 Chrome 창에서 웹사이트 도메인별로 탭 그룹화
여러 브라우저 창의 탭을 보고 이동
중복 웹페이지 감지 및 제거
대기열과 보관 보기로 나중에 읽을 페이지 저장
선택: 새로 연 탭 자동 정리(기본 꺼짐)
선택: Chrome 기본 메모리 절약 API로 유휴 탭 버리기(기본 꺼짐)
Google, Baidu 및 사용자 지정 사이트 빠른 링크
로컬 개발 환경을 구분하기 위해 localhost 포트 표시
무시 도메인, 차단 도메인, 그룹 규칙, 테마, 강조 색 설정
새 탭 커맨드 센터에서 그룹 탭, 빠른 링크, 저장 페이지, 클립보드 기록, 설정 확인
영어와 중국어 간체 전환
선택 클립보드
일반 HTTP 또는 HTTPS 웹페이지에서 텍스트 선택
Tabloom 선택 팔레트에서 형광펜 색 선택
선택한 텍스트를 자동 복사하고 로컬에 저장
같은 페이지를 다시 방문할 때 URL, XPath, 텍스트 문맥으로 하이라이트 복원
오늘, 어제 또는 특정 날짜별 클립보드 기록 확인
기록 삭제, 삭제 취소 또는 원본 페이지 열기
저장한 선택을 한 번에 다시 복사
중요한 선택 최대 5개 고정
저장한 선택에 비공개 메모 추가
선택한 텍스트를 페이지 제목과 소스 URL과 함께 복사
클립보드 기록을 Markdown 또는 JSON으로 내보내기
새 탭 홈에서 클립보드 기록 바로 보기 및 관리
제어판에서 선택 클립보드 켜기/끄기
하이라이트 복원은 최선을 다하는 방식입니다. 사이트 내용이나 구조가 크게 바뀌면 동작하지 않을 수 있습니다. 선택 클립보드는 제한된 Chrome 페이지, 입력란, 텍스트 영역, 편집 가능 영역에서는 실행되지 않습니다.
Tabloom을 설치하는 이유
붐비는 브라우저 창을 뒤지고 페이지를 수동으로 정리하는 시간을 줄여 줍니다. 새 탭 커맨드 센터에서 활성 탭, 저장 페이지, 빠른 링크, 클립보드 기록, 설정을 한곳에서 확인할 수 있습니다.
선택 클립보드는 연구, 개발, 글쓰기, 학습, 일상 브라우징에 유용합니다. 유용한 구절을 캡처하고 하이라이트하고 메모를 달고 고정한 뒤, 나중에 다시 복사하거나 원본 페이지로 돌아가세요.
모든 핵심 로직은 Chrome 내부에서 로컬로 실행됩니다. Tabloom은 외부 백엔드를 사용하지 않으며 방문 기록, 탭 제목, URL, 클립보드 기록을 개발자에게 보내지 않습니다.
설정과 저장 페이지는 Chrome 저장소를 사용합니다. 클립보드 기록은 로컬 브라우저 저장소에 남고 500개로 제한되며 Chrome 동기화로 동기화되지 않습니다. Markdown 및 JSON 내보내기는 브라우저에서 로컬로 생성됩니다.
Tabloom은 개인 데이터 통제권을 잃지 않고 브라우징을 정리하도록 돕습니다."""

DE_FULL = """Tabloom | Tab-Organizer
Tabloom ist eine Chrome-Tab-Verwaltungserweiterung für alle, die mit Dutzenden Tabs arbeiten. Sie organisiert Tabs pro Website in jedem Browserfenster und führt Tabs aus allen Fenstern in einem fokussierten Neuer-Tab-Arbeitsbereich zusammen.
Seiten schnell finden, Duplikate entfernen, Tabs für später speichern, wichtigen Text erfassen und den Browser leichter verwalten.
Kernfunktionen
Tabs in jedem Chrome-Fenster nach Website-Domain gruppieren
Tabs über mehrere Browserfenster anzeigen und dorthin springen
Doppelte Webseiten erkennen und entfernen
Seiten zum späteren Lesen mit Warteschlange und Archiv speichern
Optional neu geöffnete Tabs automatisch organisieren; standardmäßig deaktiviert
Optional inaktive Tabs mit der nativen Chrome-Speicher-API verwerfen; standardmäßig deaktiviert
Schnelllinks für Google, Baidu und eigene Websites
Localhost-Ports anzeigen, um lokale Entwicklungsumgebungen zu unterscheiden
Ignorierte Domains, blockierte Domains, Gruppierungsregeln, Themes und Akzentfarben konfigurieren
Im Neuer-Tab-Kommandozentrum gruppierte Tabs, Schnelllinks, gespeicherte Seiten, Zwischenablageverlauf und Einstellungen anzeigen
Zwischen Englisch und Vereinfachtem Chinesisch wechseln
Auswahl-Zwischenablage
Text auf gewöhnlichen HTTP- oder HTTPS-Seiten auswählen
Highlighter-Farbe aus der Tabloom-Auswahlpalette wählen
Ausgewählten Text automatisch kopieren und lokal speichern
Gespeicherte Hervorhebungen beim erneuten Besuch derselben Seite anhand von URL, XPath und Textkontext wiederherstellen
Zwischenablageverlauf nach Heute, Gestern oder bestimmten Daten prüfen
Einträge löschen, Löschen rückgängig machen oder die Originalseite öffnen
Jede gespeicherte Auswahl mit einem Klick erneut kopieren
Bis zu fünf wichtige Auswahlen anheften
Private Notizen zu gespeicherten Auswahlen hinzufügen
Ausgewählten Text zusammen mit Seitentitel und Quell-URL kopieren
Zwischenablageeinträge als Markdown oder JSON exportieren
Zwischenablageverlauf direkt von der Neuer-Tab-Startseite anzeigen und verwalten
Auswahl-Zwischenablage im Kontrollpanel ein- oder ausschalten
Die Wiederherstellung von Hervorhebungen erfolgt nach bestem Bemühen. Sie kann fehlschlagen, wenn eine Website Inhalt oder Struktur stark ändert. Die Auswahl-Zwischenablage läuft nicht auf eingeschränkten Chrome-Seiten, in Eingabefeldern, Textareas oder bearbeitbaren Bereichen.
Warum Tabloom installieren?
Tabloom reduziert die Zeit, die Sie mit dem Suchen in überfüllten Browserfenstern und dem manuellen Organisieren von Seiten verbringen. Das Neuer-Tab-Kommandozentrum bietet einen Ort für aktive Tabs, gespeicherte Seiten, Schnelllinks, Zwischenablageeinträge und Einstellungen.
Die Auswahl-Zwischenablage ist nützlich für Recherche, Entwicklung, Schreiben, Lernen und den Alltag. Erfassen Sie eine nützliche Passage, heben Sie sie hervor, fügen Sie eine Notiz hinzu, heften Sie sie an, kopieren Sie sie später erneut oder kehren Sie zur Originalseite zurück.
Die gesamte Kernlogik läuft lokal in Chrome. Tabloom nutzt kein externes Backend und sendet keinen Browserverlauf, keine Tab-Titel, URLs oder Zwischenablageeinträge an den Entwickler.
Einstellungen und gespeicherte Seiten nutzen Chrome-Speicher. Zwischenablageeinträge bleiben im lokalen Browserspeicher, sind auf 500 Einträge begrenzt und werden nicht über Chrome Sync synchronisiert. Markdown- und JSON-Exporte werden lokal im Browser erzeugt.
Tabloom hilft Ihnen, Ihr Surfen zu organisieren, ohne die Kontrolle über Ihre persönlichen Daten aufzugeben."""

FR_FULL = """Tabloom | Organisateur d’onglets
Tabloom est une extension Chrome de gestion d’onglets pour ceux qui travaillent avec des dizaines d’onglets. Elle organise les onglets par site dans chaque fenêtre du navigateur et regroupe les onglets de toutes vos fenêtres dans un espace de travail concentré sur le nouvel onglet.
Trouvez rapidement des pages, supprimez les doublons, enregistrez des onglets pour plus tard, capturez du texte important et gérez plus facilement votre navigateur.
Fonctionnalités principales
Grouper les onglets par domaine de site dans chaque fenêtre Chrome
Voir et basculer entre les onglets de plusieurs fenêtres
Détecter et supprimer les pages web en double
Enregistrer des pages pour plus tard avec file d’attente et archive
Optionnel : organiser automatiquement les nouveaux onglets ; désactivé par défaut
Optionnel : écarter les onglets inactifs via l’API native d’économie de mémoire de Chrome ; désactivé par défaut
Utiliser des liens rapides pour Google, Baidu et des sites personnalisés
Afficher les ports localhost pour distinguer les environnements de développement locaux
Configurer domaines ignorés, domaines bloqués, règles de regroupement, thèmes et couleurs d’accent
Utiliser le centre de commande du nouvel onglet pour les onglets groupés, liens rapides, pages enregistrées, historique du presse-papiers et paramètres
Basculer entre l’anglais et le chinois simplifié
Presse-papiers de sélection
Sélectionner du texte sur des pages HTTP ou HTTPS ordinaires
Choisir une couleur de surligneur dans la palette Tabloom
Copier et enregistrer automatiquement le texte sélectionné en local
Restaurer les surlignages enregistrés en revisitant la même page via URL, XPath et contexte textuel
Parcourir l’historique du presse-papiers par Aujourd’hui, Hier ou dates précises
Supprimer des enregistrements, annuler des suppressions ou ouvrir la page source
Recopier toute sélection enregistrée en un clic
Épingler jusqu’à cinq sélections importantes
Ajouter des notes privées aux sélections enregistrées
Copier le texte sélectionné avec le titre de la page et l’URL source
Exporter les enregistrements du presse-papiers en Markdown ou JSON
Voir et gérer l’historique du presse-papiers depuis la page d’accueil du nouvel onglet
Activer ou désactiver le presse-papiers de sélection depuis le panneau de contrôle
La restauration des surlignages est au mieux. Elle peut échouer si un site modifie fortement son contenu ou sa structure. Le presse-papiers de sélection ne s’exécute pas sur les pages Chrome restreintes, les champs de saisie, les zones de texte ou les zones éditables.
Pourquoi installer Tabloom ?
Tabloom réduit le temps passé à chercher dans des fenêtres surchargées et à organiser manuellement les pages. Le centre de commande du nouvel onglet regroupe onglets actifs, pages enregistrées, liens rapides, enregistrements du presse-papiers et paramètres.
Le presse-papiers de sélection est utile pour la recherche, le développement, l’écriture, l’étude et la navigation quotidienne. Capturez un passage utile, surlignez-le, ajoutez une note, épinglez-le, recopiez-le plus tard ou revenez à la page d’origine.
Toute la logique principale s’exécute localement dans Chrome. Tabloom n’utilise pas de backend externe et n’envoie pas votre historique de navigation, titres d’onglets, URL ou enregistrements du presse-papiers au développeur.
Les paramètres et pages enregistrées utilisent le stockage Chrome. Les enregistrements du presse-papiers restent dans le stockage local du navigateur, sont limités à 500 et ne sont pas synchronisés via Chrome Sync. Les exports Markdown et JSON sont générés localement dans votre navigateur.
Tabloom vous aide à organiser votre navigation sans renoncer au contrôle de vos données personnelles."""

ES_FULL = """Tabloom | Organizador de pestañas
Tabloom es una extensión de Chrome para gestionar pestañas pensada para quien trabaja con decenas de pestañas. Organiza las pestañas por sitio web en cada ventana del navegador y reúne las pestañas de todas tus ventanas en un espacio de trabajo centrado en la nueva pestaña.
Encuentra páginas con rapidez, elimina duplicados, guarda pestañas para más tarde, captura texto importante y mantén el navegador más fácil de gestionar.
Funciones principales
Agrupar pestañas por dominio del sitio en cada ventana de Chrome
Ver y saltar entre pestañas de varias ventanas del navegador
Detectar y eliminar páginas web duplicadas
Guardar páginas para leer más tarde con cola y archivo
Opcional: organizar automáticamente las pestañas nuevas; desactivado por defecto
Opcional: descartar pestañas inactivas con la API nativa de ahorro de memoria de Chrome; desactivado por defecto
Usar enlaces rápidos para Google, Baidu y sitios personalizados
Mostrar puertos de localhost para distinguir entornos de desarrollo locales
Configurar dominios ignorados, dominios bloqueados, reglas de agrupación, temas y colores de acento
Usar el centro de mando de la nueva pestaña para pestañas agrupadas, enlaces rápidos, páginas guardadas, historial del portapapeles y ajustes
Cambiar entre inglés y chino simplificado
Portapapeles de selección
Seleccionar texto en páginas HTTP o HTTPS normales
Elegir un color de resaltado en la paleta de selección de Tabloom
Copiar y guardar automáticamente el texto seleccionado en local
Restaurar resaltados guardados al volver a la misma página con URL, XPath y contexto de texto
Revisar el historial del portapapeles por Hoy, Ayer o fechas concretas
Eliminar registros, deshacer eliminaciones o abrir la página de origen
Volver a copiar cualquier selección guardada con un clic
Fijar hasta cinco selecciones importantes
Añadir notas privadas a las selecciones guardadas
Copiar el texto seleccionado junto con el título de la página y la URL de origen
Exportar registros del portapapeles como Markdown o JSON
Ver y gestionar el historial del portapapeles desde la página de inicio de la nueva pestaña
Activar o desactivar el portapapeles de selección desde el panel de control
La restauración de resaltados es de mejor esfuerzo. Puede fallar si un sitio cambia mucho su contenido o estructura. El portapapeles de selección no se ejecuta en páginas restringidas de Chrome, campos de entrada, áreas de texto ni zonas editables.
¿Por qué instalar Tabloom?
Tabloom reduce el tiempo dedicado a buscar en ventanas abarrotadas y a organizar páginas a mano. El centro de mando de la nueva pestaña te da un solo lugar para pestañas activas, páginas guardadas, enlaces rápidos, registros del portapapeles y ajustes.
El portapapeles de selección es útil para investigación, desarrollo, escritura, estudio y navegación diaria. Captura un pasaje útil, resáltalo, añade una nota, fíjalo, cópialo de nuevo más tarde o vuelve a su página original.
Toda la lógica principal se ejecuta localmente en Chrome. Tabloom no usa un backend externo y no envía tu historial de navegación, títulos de pestañas, URL ni registros del portapapeles al desarrollador.
Los ajustes y páginas guardadas usan el almacenamiento de Chrome. Los registros del portapapeles permanecen en el almacenamiento local del navegador, se limitan a 500 y no se sincronizan con Chrome Sync. Las exportaciones Markdown y JSON se generan localmente en tu navegador.
Tabloom te ayuda a organizar tu navegación sin renunciar al control de tus datos personales."""

ES_419_FULL = ES_FULL.replace("Añadir", "Agregar").replace("deshacer", "deshacer").replace(
    "¿Por qué instalar Tabloom?", "¿Por qué instalar Tabloom?"
)

PT_BR_FULL = """Tabloom | Organizador de abas
Tabloom é uma extensão do Chrome para gerenciar abas, feita para quem trabalha com dezenas de abas. Ela organiza abas por site em cada janela do navegador e reúne as abas de todas as janelas em um espaço de trabalho focado na nova aba.
Encontre páginas rapidamente, remova duplicatas, salve abas para depois, capture texto importante e deixe o navegador mais fácil de gerenciar.
Recursos principais
Agrupar abas por domínio do site em cada janela do Chrome
Ver e pular entre abas de várias janelas do navegador
Detectar e remover páginas web duplicadas
Salvar páginas para ler depois com fila e arquivo
Opcional: organizar automaticamente abas recém-abertas; desativado por padrão
Opcional: descartar abas ociosas com a API nativa de economia de memória do Chrome; desativado por padrão
Usar links rápidos para Google, Baidu e sites personalizados
Exibir portas do localhost para distinguir ambientes de desenvolvimento locais
Configurar domínios ignorados, domínios bloqueados, regras de agrupamento, temas e cores de destaque
Usar o centro de comando da nova aba para abas agrupadas, links rápidos, páginas salvas, histórico da área de transferência e configurações
Alternar entre inglês e chinês simplificado
Área de transferência de seleção
Selecionar texto em páginas HTTP ou HTTPS comuns
Escolher uma cor de destaque na paleta de seleção do Tabloom
Copiar e salvar automaticamente o texto selecionado localmente
Restaurar destaques salvos ao revisitar a mesma página usando URL, XPath e contexto de texto
Revisar o histórico da área de transferência por Hoje, Ontem ou datas específicas
Excluir registros, desfazer exclusões ou abrir a página de origem
Recopiar qualquer seleção salva com um clique
Fixar até cinco seleções importantes
Adicionar notas privadas às seleções salvas
Copiar o texto selecionado junto com o título da página e a URL de origem
Exportar registros da área de transferência como Markdown ou JSON
Ver e gerenciar o histórico da área de transferência diretamente na página inicial da nova aba
Ativar ou desativar a área de transferência de seleção no painel de controle
A restauração de destaques é de melhor esforço. Pode falhar se um site mudar bastante o conteúdo ou a estrutura. A área de transferência de seleção não roda em páginas restritas do Chrome, campos de entrada, áreas de texto ou regiões editáveis.
Por que instalar o Tabloom?
O Tabloom reduz o tempo gasto procurando em janelas lotadas e organizando páginas manualmente. O centro de comando da nova aba reúne abas ativas, páginas salvas, links rápidos, registros da área de transferência e configurações.
A área de transferência de seleção é útil para pesquisa, desenvolvimento, escrita, estudo e navegação do dia a dia. Capture um trecho útil, destaque-o, adicione uma nota, fixe-o, copie de novo depois ou volte à página original.
Toda a lógica principal roda localmente no Chrome. O Tabloom não usa backend externo e não envia seu histórico de navegação, títulos de abas, URLs ou registros da área de transferência ao desenvolvedor.
Configurações e páginas salvas usam o armazenamento do Chrome. Os registros da área de transferência ficam no armazenamento local do navegador, limitados a 500, e não são sincronizados pelo Chrome Sync. Exportações Markdown e JSON são geradas localmente no navegador.
O Tabloom ajuda a organizar a navegação sem abrir mão do controle dos seus dados pessoais."""

PT_PT_FULL = """Tabloom | Organizador de separadores
Tabloom é uma extensão do Chrome para gerir separadores, feita para quem trabalha com dezenas de separadores. Organiza os separadores por site em cada janela do browser e reúne os separadores de todas as janelas num espaço de trabalho focado no novo separador.
Encontre páginas rapidamente, remova duplicados, guarde separadores para mais tarde, capture texto importante e mantenha o browser mais fácil de gerir.
Funcionalidades principais
Agrupar separadores por domínio do site em cada janela do Chrome
Ver e saltar entre separadores de várias janelas do browser
Detetar e remover páginas web duplicadas
Guardar páginas para ler mais tarde com fila e arquivo
Opcional: organizar automaticamente separadores recém-abertos; desativado por predefinição
Opcional: descartar separadores inativos com a API nativa de poupança de memória do Chrome; desativado por predefinição
Usar ligações rápidas para Google, Baidu e sites personalizados
Mostrar portas do localhost para distinguir ambientes de desenvolvimento locais
Configurar domínios ignorados, domínios bloqueados, regras de agrupamento, temas e cores de destaque
Usar o centro de comando do novo separador para separadores agrupados, ligações rápidas, páginas guardadas, histórico da área de transferência e definições
Alternar entre inglês e chinês simplificado
Área de transferência de seleção
Selecionar texto em páginas HTTP ou HTTPS comuns
Escolher uma cor de destaque na paleta de seleção do Tabloom
Copiar e guardar automaticamente o texto selecionado localmente
Restaurar destaques guardados ao revisitar a mesma página com URL, XPath e contexto de texto
Rever o histórico da área de transferência por Hoje, Ontem ou datas específicas
Eliminar registos, anular eliminações ou abrir a página de origem
Voltar a copiar qualquer seleção guardada com um clique
Fixar até cinco seleções importantes
Adicionar notas privadas às seleções guardadas
Copiar o texto selecionado juntamente com o título da página e o URL de origem
Exportar registos da área de transferência como Markdown ou JSON
Ver e gerir o histórico da área de transferência diretamente na página inicial do novo separador
Ativar ou desativar a área de transferência de seleção no painel de controlo
A restauração de destaques é de melhor esforço. Pode falhar se um site alterar bastante o conteúdo ou a estrutura. A área de transferência de seleção não funciona em páginas restritas do Chrome, campos de entrada, áreas de texto ou regiões editáveis.
Porquê instalar o Tabloom?
O Tabloom reduz o tempo gasto a procurar em janelas cheias e a organizar páginas manualmente. O centro de comando do novo separador reúne separadores ativos, páginas guardadas, ligações rápidas, registos da área de transferência e definições.
A área de transferência de seleção é útil para investigação, desenvolvimento, escrita, estudo e navegação quotidiana. Capture uma passagem útil, destaque-a, adicione uma nota, fixe-a, copie novamente mais tarde ou regresse à página original.
Toda a lógica principal corre localmente no Chrome. O Tabloom não usa backend externo e não envia o seu histórico de navegação, títulos de separadores, URLs ou registos da área de transferência ao programador.
As definições e páginas guardadas usam o armazenamento do Chrome. Os registos da área de transferência permanecem no armazenamento local do browser, limitados a 500, e não são sincronizados pelo Chrome Sync. As exportações Markdown e JSON são geradas localmente no browser.
O Tabloom ajuda a organizar a navegação sem abdicar do controlo dos seus dados pessoais."""

IT_FULL = """Tabloom | Organizzatore di schede
Tabloom è un’estensione Chrome per gestire le schede, pensata per chi lavora con decine di schede. Organizza le schede per sito in ogni finestra del browser e riunisce le schede di tutte le finestre in uno spazio di lavoro focalizzato nella nuova scheda.
Trova le pagine rapidamente, rimuovi i duplicati, salva le schede per dopo, cattura testo importante e tieni il browser più facile da gestire.
Funzionalità principali
Raggruppare le schede per dominio del sito in ogni finestra Chrome
Visualizzare e passare tra schede di più finestre del browser
Rilevare e rimuovere pagine web duplicate
Salvare pagine da leggere più tardi con coda e archivio
Opzionale: organizzare automaticamente le nuove schede; disattivato per impostazione predefinita
Opzionale: scartare le schede inattive con l’API nativa di risparmio memoria di Chrome; disattivato per impostazione predefinita
Usare collegamenti rapidi per Google, Baidu e siti personalizzati
Mostrare le porte localhost per distinguere ambienti di sviluppo locali
Configurare domini ignorati, domini bloccati, regole di raggruppamento, temi e colori di accento
Usare il centro di comando della nuova scheda per schede raggruppate, collegamenti rapidi, pagine salvate, cronologia degli appunti e impostazioni
Passare tra inglese e cinese semplificato
Appunti di selezione
Selezionare testo su pagine HTTP o HTTPS comuni
Scegliere un colore evidenziatore dalla palette di selezione Tabloom
Copiare e salvare automaticamente il testo selezionato in locale
Ripristinare le evidenziazioni salvate rivisitando la stessa pagina con URL, XPath e contesto testuale
Rivedere la cronologia degli appunti per Oggi, Ieri o date specifiche
Eliminare record, annullare eliminazioni o aprire la pagina di origine
Ricopiare qualsiasi selezione salvata con un clic
Fissare fino a cinque selezioni importanti
Aggiungere note private alle selezioni salvate
Copiare il testo selezionato insieme al titolo della pagina e all’URL di origine
Esportare i record degli appunti come Markdown o JSON
Visualizzare e gestire la cronologia degli appunti dalla home della nuova scheda
Attivare o disattivare gli appunti di selezione dal pannello di controllo
Il ripristino delle evidenziazioni è best effort. Può non funzionare se un sito cambia molto contenuto o struttura. Gli appunti di selezione non funzionano su pagine Chrome limitate, campi di input, textarea o aree modificabili.
Perché installare Tabloom?
Tabloom riduce il tempo speso a cercare in finestre affollate e a organizzare le pagine manualmente. Il centro di comando della nuova scheda offre un unico posto per schede attive, pagine salvate, collegamenti rapidi, record degli appunti e impostazioni.
Gli appunti di selezione sono utili per ricerca, sviluppo, scrittura, studio e navigazione quotidiana. Cattura un passaggio utile, evidenzialo, aggiungi una nota, fissalo, copialo di nuovo più tardi o torna alla pagina originale.
Tutta la logica principale gira localmente in Chrome. Tabloom non usa un backend esterno e non invia cronologia di navigazione, titoli delle schede, URL o record degli appunti allo sviluppatore.
Impostazioni e pagine salvate usano lo storage di Chrome. I record degli appunti restano nello storage locale del browser, limitati a 500, e non vengono sincronizzati con Chrome Sync. Le esportazioni Markdown e JSON sono generate localmente nel browser.
Tabloom ti aiuta a organizzare la navigazione senza rinunciare al controllo dei tuoi dati personali."""

RU_FULL = """Tabloom | Органайзер вкладок
Tabloom — расширение Chrome для управления вкладками для тех, кто работает с десятками вкладок. Оно группирует вкладки по сайтам в каждом окне браузера и собирает вкладки из всех окон в сфокусированном рабочем пространстве новой вкладки.
Быстро находите страницы, удаляйте дубликаты, сохраняйте вкладки на потом, сохраняйте важный текст и упрощайте управление браузером.
Основные возможности
Группировать вкладки по домену сайта в каждом окне Chrome
Просматривать вкладки и переходить к ним в нескольких окнах браузера
Обнаруживать и удалять дубликаты веб-страниц
Сохранять страницы для чтения позже с очередью и архивом
Опционально автоматически упорядочивать новые вкладки; по умолчанию выключено
Опционально выгружать неактивные вкладки через встроенный API экономии памяти Chrome; по умолчанию выключено
Быстрые ссылки на Google, Baidu и пользовательские сайты
Показывать порты localhost, чтобы различать локальные среды разработки
Настраивать игнорируемые и блокируемые домены, правила группировки, темы и акцентные цвета
Центр управления новой вкладки: сгруппированные вкладки, быстрые ссылки, сохранённые страницы, история буфера обмена и настройки
Переключение между английским и упрощённым китайским
Буфер обмена выделения
Выделять текст на обычных страницах HTTP или HTTPS
Выбирать цвет маркера в палитре выделения Tabloom
Автоматически копировать и сохранять выделенный текст локально
Восстанавливать сохранённые выделения при повторном посещении страницы по URL, XPath и текстовому контексту
Просматривать историю буфера обмена за Сегодня, Вчера или по датам
Удалять записи, отменять удаление или открывать исходную страницу
Повторно копировать любое сохранённое выделение одним щелчком
Закреплять до пяти важных выделений
Добавлять личные заметки к сохранённым выделениям
Копировать выделенный текст вместе с заголовком страницы и URL источника
Экспортировать записи буфера обмена в Markdown или JSON
Просматривать и управлять историей буфера обмена с главной страницы новой вкладки
Включать и выключать буфер обмена выделения в панели управления
Восстановление выделений — по возможности. Оно может не сработать, если сайт сильно изменил содержимое или структуру. Буфер обмена выделения не работает на ограниченных страницах Chrome, в полях ввода, textarea и редактируемых областях.
Зачем устанавливать Tabloom?
Tabloom сокращает время на поиск во переполненных окнах и ручную организацию страниц. Центр управления новой вкладки собирает активные вкладки, сохранённые страницы, быстрые ссылки, записи буфера обмена и настройки в одном месте.
Буфер обмена выделения полезен для исследований, разработки, письма, учёбы и повседневного просмотра. Сохраните полезный фрагмент, выделите, добавьте заметку, закрепите, скопируйте позже снова или вернитесь на исходную страницу.
Вся основная логика работает локально в Chrome. Tabloom не использует внешний backend и не отправляет историю просмотра, заголовки вкладок, URL или записи буфера обмена разработчику.
Настройки и сохранённые страницы используют хранилище Chrome. Записи буфера обмена остаются в локальном хранилище браузера, ограничены 500 записями и не синхронизируются через Chrome Sync. Экспорт Markdown и JSON создаётся локально в браузере.
Tabloom помогает организовать просмотр, не отказываясь от контроля над личными данными."""

NL_FULL = """Tabloom | Tabblad-organizer
Tabloom is een Chrome-extensie voor tabbladbeheer voor mensen die met tientallen tabbladen werken. Het ordent tabbladen per website in elk browservenster en brengt tabbladen uit al je vensters samen in een gerichte werkruimte op het nieuwe tabblad.
Vind pagina’s snel, verwijder duplicaten, bewaar tabbladen voor later, leg belangrijke tekst vast en houd je browser beter beheersbaar.
Kernfuncties
Tabbladen groeperen op websitedomein in elk Chrome-venster
Tabbladen in meerdere browservensters bekijken en ernaar springen
Dubbele webpagina’s detecteren en verwijderen
Pagina’s bewaren om later te lezen met wachtrij- en archiefweergaven
Optioneel nieuw geopende tabbladen automatisch ordenen; standaard uit
Optioneel inactieve tabbladen verwerpen met de native geheugen-API van Chrome; standaard uit
Snelkoppelingen voor Google, Baidu en aangepaste websites
Localhost-poorten tonen om lokale ontwikkelomgevingen te onderscheiden
Genegeerde domeinen, geblokkeerde domeinen, groeperingsregels, thema’s en accentkleuren configureren
Het commandocentrum op het nieuwe tabblad gebruiken voor gegroepeerde tabbladen, snelkoppelingen, bewaarde pagina’s, klembordgeschiedenis en instellingen
Schakelen tussen Engels en Vereenvoudigd Chinees
Selectieklembord
Tekst selecteren op gewone HTTP- of HTTPS-webpagina’s
Een markeerkleur kiezen uit het Tabloom-selectiepalet
Geselecteerde tekst automatisch lokaal kopiëren en opslaan
Opgeslagen markeringen herstellen bij opnieuw bezoeken van dezelfde pagina via URL, XPath en tekstcontext
Klembordgeschiedenis bekijken op Vandaag, Gisteren of specifieke data
Records verwijderen, verwijderingen ongedaan maken of de bronpagina openen
Elke opgeslagen selectie met één klik opnieuw kopiëren
Tot vijf belangrijke selecties vastzetten
Privénotities toevoegen aan opgeslagen selecties
Geselecteerde tekst kopiëren samen met paginatitel en bron-URL
Klembordrecords exporteren als Markdown of JSON
Klembordgeschiedenis direct vanaf de startpagina van het nieuwe tabblad bekijken en beheren
Het selectieklembord in- of uitschakelen via het bedieningspaneel
Herstel van markeringen is best effort. Het kan mislukken als een website inhoud of structuur sterk wijzigt. Het selectieklembord werkt niet op beperkte Chrome-pagina’s, invoervelden, tekstgebieden of bewerkbare gebieden.
Waarom Tabloom installeren?
Tabloom vermindert de tijd die je besteedt aan zoeken in volle browservensters en handmatig ordenen van pagina’s. Het commandocentrum op het nieuwe tabblad geeft één plek voor actieve tabbladen, bewaarde pagina’s, snelkoppelingen, klembordrecords en instellingen.
Het selectieklembord is nuttig voor onderzoek, ontwikkeling, schrijven, studie en dagelijks browsen. Leg een nuttige passage vast, markeer hem, voeg een notitie toe, zet vast, kopieer later opnieuw of ga terug naar de originele pagina.
Alle kernlogica draait lokaal in Chrome. Tabloom gebruikt geen externe backend en stuurt je browsegeschiedenis, tabtitels, URL’s of klembordrecords niet naar de ontwikkelaar.
Instellingen en bewaarde pagina’s gebruiken Chrome-opslag. Klembordrecords blijven in lokale browseropslag, zijn beperkt tot 500 en worden niet gesynchroniseerd via Chrome Sync. Markdown- en JSON-exports worden lokaal in je browser gegenereerd.
Tabloom helpt je browsen te organiseren zonder de controle over je persoonlijke gegevens op te geven."""

PL_FULL = """Tabloom | Organizator kart
Tabloom to rozszerzenie Chrome do zarządzania kartami dla osób pracujących z dziesiątkami kart. Porządkuje karty według witryn w każdym oknie przeglądarki i zbiera karty ze wszystkich okien w skupionym obszarze roboczym nowej karty.
Szybko znajduj strony, usuwaj duplikaty, zapisuj karty na później, przechwytuj ważny tekst i łatwiej zarządzaj przeglądarką.
Główne funkcje
Grupowanie kart według domeny witryny w każdym oknie Chrome
Przeglądanie i przechodzenie między kartami w wielu oknach przeglądarki
Wykrywanie i usuwanie zduplikowanych stron
Zapisywanie stron do przeczytania później z kolejką i archiwum
Opcjonalnie automatyczne porządkowanie nowo otwartych kart; domyślnie wyłączone
Opcjonalnie odrzucanie nieaktywnych kart natywnym API oszczędzania pamięci Chrome; domyślnie wyłączone
Szybkie linki do Google, Baidu i własnych witryn
Wyświetlanie portów localhost w celu rozróżnienia lokalnych środowisk deweloperskich
Konfiguracja ignorowanych domen, zablokowanych domen, reguł grupowania, motywów i kolorów akcentu
Centrum dowodzenia nowej karty: zgrupowane karty, szybkie linki, zapisane strony, historia schowka i ustawienia
Przełączanie między angielskim a uproszczonym chińskim
Schowek zaznaczenia
Zaznaczanie tekstu na zwykłych stronach HTTP lub HTTPS
Wybór koloru zakreślacza z palety zaznaczenia Tabloom
Automatyczne kopiowanie i lokalne zapisywanie zaznaczonego tekstu
Przywracanie zapisanych podświetleń przy ponownej wizycie na tej samej stronie na podstawie URL, XPath i kontekstu tekstu
Przeglądanie historii schowka według Dziś, Wczoraj lub konkretnych dat
Usuwanie rekordów, cofanie usunięć lub otwieranie strony źródłowej
Ponowne kopiowanie dowolnego zapisanego zaznaczenia jednym kliknięciem
Przypinanie do pięciu ważnych zaznaczeń
Dodawanie prywatnych notatek do zapisanych zaznaczeń
Kopiowanie zaznaczonego tekstu wraz z tytułem strony i URL źródła
Eksport rekordów schowka jako Markdown lub JSON
Przeglądanie i zarządzanie historią schowka bezpośrednio ze strony głównej nowej karty
Włączanie lub wyłączanie schowka zaznaczenia w panelu sterowania
Przywracanie podświetleń działa w miarę możliwości. Może nie działać, jeśli witryna mocno zmieni treść lub strukturę. Schowek zaznaczenia nie działa na ograniczonych stronach Chrome, w polach wprowadzania, obszarach tekstu ani obszarach edytowalnych.
Dlaczego zainstalować Tabloom?
Tabloom skraca czas spędzany na szukaniu w zatłoczonych oknach i ręcznym porządkowaniu stron. Centrum dowodzenia nowej karty zbiera aktywne karty, zapisane strony, szybkie linki, rekordy schowka i ustawienia w jednym miejscu.
Schowek zaznaczenia przydaje się do badań, developmentu, pisania, nauki i codziennego przeglądania. Przechwyć przydatny fragment, podświetl, dodaj notatkę, przypnij, skopiuj ponownie później lub wróć do oryginalnej strony.
Cała główna logika działa lokalnie w Chrome. Tabloom nie używa zewnętrznego backendu i nie wysyła historii przeglądania, tytułów kart, URL-i ani rekordów schowka do dewelopera.
Ustawienia i zapisane strony używają magazynu Chrome. Rekordy schowka pozostają w lokalnym magazynie przeglądarki, są ograniczone do 500 i nie są synchronizowane przez Chrome Sync. Eksporty Markdown i JSON są generowane lokalnie w przeglądarce.
Tabloom pomaga organizować przeglądanie bez oddawania kontroli nad danymi osobowymi."""

TR_FULL = """Tabloom | Sekme Düzenleyici
Tabloom, onlarca sekmeyle çalışanlar için bir Chrome sekme yönetimi uzantısıdır. Her tarayıcı penceresinde sekmeleri web sitesine göre düzenler ve tüm pencerelerinizdeki sekmeleri odaklı bir yeni sekme çalışma alanında bir araya getirir.
Sayfaları hızlı bulun, yinelenenleri kaldırın, sekmeleri sonraya kaydedin, önemli metni yakalayın ve tarayıcınızı daha kolay yönetin.
Temel özellikler
Her Chrome penceresinde sekmeleri site alan adına göre grupla
Birden fazla tarayıcı penceresindeki sekmeleri görüntüle ve aralarında atla
Yinelenen web sayfalarını algıla ve kaldır
Kuyruk ve arşiv görünümleriyle sayfaları sonra okumak için kaydet
İsteğe bağlı: yeni açılan sekmeleri otomatik düzenle; varsayılan kapalı
İsteğe bağlı: Chrome’un yerel bellek tasarrufu API’siyle boştaki sekmeleri at; varsayılan kapalı
Google, Baidu ve özel siteler için hızlı bağlantılar
Yerel geliştirme ortamlarını ayırt etmek için localhost bağlantı noktalarını göster
Yok sayılan alan adları, engellenen alan adları, gruplama kuralları, temalar ve vurgu renklerini yapılandır
Yeni sekme komuta merkezinde gruplu sekmeler, hızlı bağlantılar, kaydedilmiş sayfalar, pano geçmişi ve ayarlar
İngilizce ile Basitleştirilmiş Çince arasında geçiş
Seçim panosu
Sıradan HTTP veya HTTPS web sayfalarında metin seç
Tabloom seçim paletinden bir vurgu rengi seç
Seçilen metni otomatik kopyala ve yerel olarak kaydet
Aynı sayfayı yeniden ziyaret ederken URL, XPath ve metin bağlamıyla kayıtlı vurguları geri yükle
Pano geçmişini Bugün, Dün veya belirli tarihlere göre incele
Kayıtları sil, silmeyi geri al veya kaynak sayfayı aç
Kaydedilmiş herhangi bir seçimi tek tıkla yeniden kopyala
En fazla beş önemli seçimi sabitle
Kaydedilmiş seçimlere özel notlar ekle
Seçilen metni sayfa başlığı ve kaynak URL ile birlikte kopyala
Pano kayıtlarını Markdown veya JSON olarak dışa aktar
Pano geçmişini doğrudan yeni sekme ana sayfasından görüntüle ve yönet
Kontrol panelinden seçim panosunu aç veya kapat
Vurgu geri yükleme en iyi çaba esasına göredir. Bir site içerik veya yapısını önemli ölçüde değiştirirse çalışmayabilir. Seçim panosu kısıtlı Chrome sayfalarında, giriş alanlarında, metin alanlarında veya düzenlenebilir bölgelerde çalışmaz.
Neden Tabloom kurmalısınız?
Tabloom, kalabalık tarayıcı pencerelerinde arama ve sayfaları elle düzenleme süresini azaltır. Yeni sekme komuta merkezi; etkin sekmeler, kaydedilmiş sayfalar, hızlı bağlantılar, pano kayıtları ve ayarlar için tek bir yer sunar.
Seçim panosu araştırma, geliştirme, yazma, çalışma ve günlük gezinme için kullanışlıdır. Yararlı bir pasajı yakalayın, vurgulayın, not ekleyin, sabitleyin, sonra yeniden kopyalayın veya orijinal sayfasına dönün.
Tüm temel mantık Chrome içinde yerel çalışır. Tabloom harici bir arka uç kullanmaz ve gezinme geçmişinizi, sekme başlıklarını, URL’leri veya pano kayıtlarını geliştiriciye göndermez.
Ayarlar ve kaydedilmiş sayfalar Chrome depolamasını kullanır. Pano kayıtları yerel tarayıcı depolamasında kalır, 500 kayıtla sınırlıdır ve Chrome Sync ile senkronize edilmez. Markdown ve JSON dışa aktarımları tarayıcınızda yerel olarak oluşturulur.
Tabloom, kişisel verilerinizin kontrolünden vazgeçmeden gezinmenizi düzenlemenize yardımcı olur."""

VI_FULL = """Tabloom | Trình sắp xếp thẻ
Tabloom là tiện ích quản lý thẻ Chrome dành cho người làm việc với hàng chục thẻ. Nó sắp xếp thẻ theo trang web trong từng cửa sổ trình duyệt và gom thẻ từ mọi cửa sổ vào không gian làm việc tập trung trên thẻ mới.
Tìm trang nhanh, xóa trùng lặp, lưu thẻ để xem sau, chụp văn bản quan trọng và quản lý trình duyệt dễ hơn.
Tính năng cốt lõi
Nhóm thẻ theo tên miền trang web trong mỗi cửa sổ Chrome
Xem và chuyển giữa các thẻ trên nhiều cửa sổ trình duyệt
Phát hiện và xóa trang web trùng lặp
Lưu trang để đọc sau với hàng đợi và kho lưu trữ
Tùy chọn: tự động sắp xếp thẻ mới mở; mặc định tắt
Tùy chọn: hủy thẻ nhàn rỗi bằng API tiết kiệm bộ nhớ gốc của Chrome; mặc định tắt
Liên kết nhanh tới Google, Baidu và trang tùy chỉnh
Hiển thị cổng localhost để phân biệt môi trường phát triển cục bộ
Cấu hình tên miền bỏ qua, tên miền chặn, quy tắc nhóm, chủ đề và màu nhấn
Dùng trung tâm lệnh thẻ mới để xem thẻ đã nhóm, liên kết nhanh, trang đã lưu, lịch sử clipboard và cài đặt
Chuyển giữa tiếng Anh và tiếng Trung giản thể
Clipboard vùng chọn
Chọn văn bản trên trang HTTP hoặc HTTPS thông thường
Chọn màu đánh dấu từ bảng màu vùng chọn Tabloom
Tự động sao chép và lưu văn bản đã chọn cục bộ
Khôi phục đánh dấu đã lưu khi quay lại cùng trang bằng URL, XPath và ngữ cảnh văn bản
Xem lịch sử clipboard theo Hôm nay, Hôm qua hoặc ngày cụ thể
Xóa bản ghi, hoàn tác xóa hoặc mở trang nguồn gốc
Sao chép lại mọi vùng chọn đã lưu bằng một cú nhấp
Ghim tối đa năm vùng chọn quan trọng
Thêm ghi chú riêng cho vùng chọn đã lưu
Sao chép văn bản đã chọn cùng tiêu đề trang và URL nguồn
Xuất bản ghi clipboard dạng Markdown hoặc JSON
Xem và quản lý lịch sử clipboard ngay từ trang chủ thẻ mới
Bật hoặc tắt clipboard vùng chọn từ bảng điều khiển
Khôi phục đánh dấu là nỗ lực tốt nhất. Có thể không hoạt động nếu trang web thay đổi mạnh nội dung hoặc cấu trúc. Clipboard vùng chọn không chạy trên trang Chrome bị hạn chế, ô nhập, vùng văn bản hoặc vùng có thể chỉnh sửa.
Vì sao cài Tabloom?
Tabloom giúp giảm thời gian tìm kiếm trong cửa sổ trình duyệt chật chội và sắp xếp trang thủ công. Trung tâm lệnh thẻ mới cho bạn một nơi để xem thẻ đang mở, trang đã lưu, liên kết nhanh, bản ghi clipboard và cài đặt.
Clipboard vùng chọn hữu ích cho nghiên cứu, phát triển, viết lách, học tập và duyệt web hàng ngày. Chụp đoạn hữu ích, đánh dấu, thêm ghi chú, ghim, sao chép lại sau hoặc quay lại trang gốc.
Toàn bộ logic cốt lõi chạy cục bộ trong Chrome. Tabloom không dùng backend bên ngoài và không gửi lịch sử duyệt, tiêu đề thẻ, URL hay bản ghi clipboard cho nhà phát triển.
Cài đặt và trang đã lưu dùng bộ nhớ Chrome. Bản ghi clipboard nằm trong bộ nhớ trình duyệt cục bộ, giới hạn 500 bản ghi và không đồng bộ qua Chrome Sync. Xuất Markdown và JSON được tạo cục bộ trong trình duyệt.
Tabloom giúp bạn sắp xếp việc duyệt web mà không từ bỏ quyền kiểm soát dữ liệu cá nhân."""

TH_FULL = """Tabloom | ตัวจัดระเบียบแท็บ
Tabloom คือส่วนขยาย Chrome สำหรับจัดการแท็บสำหรับผู้ที่ทำงานกับแท็บหลายสิบแท็บ จัดระเบียบแท็บตามเว็บไซต์ในแต่ละหน้าต่างเบราว์เซอร์ และรวบรวมแท็บจากทุกหน้าต่างไว้ในพื้นที่ทำงานโฟกัสของแท็บใหม่
ค้นหาหน้าเว็บได้เร็ว ลบหน้าซ้ำ บันทึกแท็บไว้ดูทีหลัง จับข้อความสำคัญ และจัดการเบราว์เซอร์ได้ง่ายขึ้น
ฟีเจอร์หลัก
จัดกลุ่มแท็บตามโดเมนเว็บไซต์ในแต่ละหน้าต่าง Chrome
ดูและสลับแท็บข้ามหลายหน้าต่างเบราว์เซอร์
ตรวจจับและลบหน้าเว็บซ้ำ
บันทึกหน้าเพื่ออ่านทีหลังด้วยคิวและคลังเก็บ
ทางเลือก: จัดระเบียบแท็บที่เปิดใหม่โดยอัตโนมัติ; ปิดตามค่าเริ่มต้น
ทางเลือก: ทิ้งแท็บที่ไม่ได้ใช้งานด้วย API ประหยัดหน่วยความจำของ Chrome; ปิดตามค่าเริ่มต้น
ใช้ลิงก์ด่วนไปยัง Google, Baidu และเว็บไซต์ที่กำหนดเอง
แสดงพอร์ต localhost เพื่อแยกสภาพแวดล้อมพัฒนาในเครื่อง
ตั้งค่าโดเมนที่ละเว้น โดเมนที่บล็อก กฎการจัดกลุ่ม ธีม และสีเน้น
ใช้ศูนย์บัญชาการแท็บใหม่เพื่อดูแท็บที่จัดกลุ่ม ลิงก์ด่วน หน้าที่บันทึก ประวัติคลิปบอร์ด และการตั้งค่า
สลับระหว่างภาษาอังกฤษกับจีนตัวย่อ
คลิปบอร์ดการเลือก
เลือกข้อความบนหน้าเว็บ HTTP หรือ HTTPS ทั่วไป
เลือกสีไฮไลต์จากจานสีการเลือกของ Tabloom
คัดลอกและบันทึกข้อความที่เลือกไว้ในเครื่องโดยอัตโนมัติ
คืนค่าไฮไลต์ที่บันทึกเมื่อกลับมาที่หน้าเดิมด้วย URL, XPath และบริบทข้อความ
ดูประวัติคลิปบอร์ดตามวันนี้ เมื่อวาน หรือวันที่ระบุ
ลบบันทึก เลิกทำลบ หรือเปิดหน้าต้นทาง
คัดลอกการเลือกที่บันทึกไว้ซ้ำได้ในคลิกเดียว
ปักหมุดการเลือกสำคัญได้สูงสุดห้ารายการ
เพิ่มบันทึกส่วนตัวให้การเลือกที่บันทึกไว้
คัดลอกข้อความที่เลือกพร้อมชื่อหน้าและ URL ต้นทาง
ส่งออกบันทึกคลิปบอร์ดเป็น Markdown หรือ JSON
ดูและจัดการประวัติคลิปบอร์ดจากหน้าแรกของแท็บใหม่โดยตรง
เปิดหรือปิดคลิปบอร์ดการเลือกจากแผงควบคุม
การคืนค่าไฮไลต์เป็นแบบพยายามอย่างดีที่สุด อาจใช้ไม่ได้หากเว็บไซต์เปลี่ยนเนื้อหาหรือโครงสร้างมาก คลิปบอร์ดการเลือกไม่ทำงานบนหน้า Chrome ที่ถูกจำกัด ช่องป้อนข้อมูล พื้นที่ข้อความ หรือพื้นที่แก้ไขได้
ทำไมต้องติดตั้ง Tabloom?
Tabloom ช่วยลดเวลาค้นหาในหน้าต่างเบราว์เซอร์ที่แน่นและจัดระเบียบหน้าด้วยมือ ศูนย์บัญชาการแท็บใหม่ให้ที่เดียวสำหรับแท็บที่ใช้งาน หน้าที่บันทึก ลิงก์ด่วน บันทึกคลิปบอร์ด และการตั้งค่า
คลิปบอร์ดการเลือกมีประโยชน์กับการวิจัย พัฒนา เขียน อ่านหนังสือ และท่องเว็บประจำวัน จับข้อความที่มีประโยชน์ ไฮไลต์ เพิ่มบันทึก ปักหมุด คัดลอกซ้ำทีหลัง หรือกลับไปหน้าเดิม
ตรรกะหลักทั้งหมดทำงานในเครื่องภายใน Chrome Tabloom ไม่ใช้แบ็กเอนด์ภายนอก และไม่ส่งประวัติการท่องเว็บ ชื่อแท็บ URL หรือบันทึกคลิปบอร์ดไปยังนักพัฒนา
การตั้งค่าและหน้าที่บันทึกใช้ที่เก็บของ Chrome บันทึกคลิปบอร์ดอยู่ในที่เก็บเบราว์เซอร์ในเครื่อง จำกัด 500 รายการ และไม่ซิงค์ผ่าน Chrome Sync การส่งออก Markdown และ JSON สร้างในเครื่องในเบราว์เซอร์ของคุณ
Tabloom ช่วยจัดระเบียบการท่องเว็บโดยไม่ต้องสละการควบคุมข้อมูลส่วนบุคคล"""

AR_FULL = """Tabloom | منظم علامات التبويب
Tabloom هو امتداد Chrome لإدارة علامات التبويب لمن يعملون بعشرات علامات التبويب. ينظّم علامات التبويب حسب الموقع داخل كل نافذة متصفح ويجمع علامات التبويب من جميع نوافذك في مساحة عمل مركّزة بعلامة تبويب جديدة.
اعثر على الصفحات بسرعة، وأزل التكرارات، واحفظ علامات التبويب لوقت لاحق، والتقط نصًا مهمًا، واجعل المتصفح أسهل في الإدارة.
الميزات الأساسية
تجميع علامات التبويب حسب نطاق الموقع داخل كل نافذة Chrome
عرض علامات التبويب والتنقل بينها عبر عدة نوافذ متصفح
اكتشاف صفحات الويب المكررة وإزالتها
حفظ الصفحات للقراءة لاحقًا مع قائمة انتظار وأرشيف
اختياري: تنظيم علامات التبويب الجديدة تلقائيًا؛ معطّل افتراضيًا
اختياري: تجاهل علامات التبويب الخاملة باستخدام واجهة توفير الذاكرة الأصلية في Chrome؛ معطّل افتراضيًا
استخدام روابط سريعة لـ Google وBaidu ومواقع مخصصة
عرض منافذ localhost للتمييز بين بيئات التطوير المحلية
تكوين النطاقات المتجاهلة والمحظورة وقواعد التجميع والسمات وألوان التمييز
استخدام مركز أوامر علامة التبويب الجديدة لعرض المجموعات والروابط السريعة والصفحات المحفوظة وسجل الحافظة والإعدادات
التبديل بين الإنجليزية والصينية المبسطة
حافظة التحديد
تحديد نص في صفحات HTTP أو HTTPS العادية
اختيار لون تمييز من لوحة تحديد Tabloom
نسخ النص المحدد وحفظه محليًا تلقائيًا
استعادة التمييزات المحفوظة عند إعادة زيارة الصفحة نفسها باستخدام URL وXPath وسياق النص
مراجعة سجل الحافظة حسب اليوم أو الأمس أو تواريخ محددة
حذف السجلات أو التراجع عن الحذف أو فتح الصفحة المصدر
إعادة نسخ أي تحديد محفوظ بنقرة واحدة
تثبيت ما يصل إلى خمسة تحديدات مهمة
إضافة ملاحظات خاصة للتحديدات المحفوظة
نسخ النص المحدد مع عنوان الصفحة ورابط المصدر
تصدير سجلات الحافظة بصيغة Markdown أو JSON
عرض سجل الحافظة وإدارته مباشرة من الصفحة الرئيسية لعلامة التبويب الجديدة
تشغيل حافظة التحديد أو إيقافها من لوحة التحكم
استعادة التمييز بأفضل جهد. قد لا تعمل إذا غيّر الموقع محتواه أو بنيته بشكل كبير. لا تعمل حافظة التحديد على صفحات Chrome المقيدة أو حقول الإدخال أو مناطق النص أو المناطق القابلة للتحرير.
لماذا تثبّت Tabloom؟
يساعد Tabloom على تقليل الوقت المستغرق في البحث داخل نوافذ مزدحمة وتنظيم الصفحات يدويًا. يمنحك مركز أوامر علامة التبويب الجديدة مكانًا واحدًا لمراجعة علامات التبويب النشطة والصفحات المحفوظة والروابط السريعة وسجلات الحافظة والإعدادات.
حافظة التحديد مفيدة للبحث والتطوير والكتابة والدراسة والتصفح اليومي. التقط مقطعًا مفيدًا، وميّزه، وأضف ملاحظة، وثبّته، وانسخه لاحقًا، أو عد إلى صفحته الأصلية.
يعمل كل المنطق الأساسي محليًا داخل Chrome. لا يستخدم Tabloom خلفية خارجية ولا يرسل سجل التصفح أو عناوين علامات التبويب أو عناوين URL أو سجلات الحافظة إلى المطوّر.
تستخدم الإعدادات والصفحات المحفوظة تخزين Chrome. تبقى سجلات الحافظة في التخزين المحلي للمتصفح، ومحدودة بـ 500 سجلًا، ولا تُزامَن عبر Chrome Sync. تُنشأ تصديرات Markdown وJSON محليًا في متصفحك.
يساعدك Tabloom على تنظيم تصفحك دون التخلي عن السيطرة على بياناتك الشخصية."""

HI_FULL = """Tabloom | टैब आयोजक
Tabloom उन लोगों के लिए Chrome टैब प्रबंधन एक्सटेंशन है जो दर्जनों टैब के साथ काम करते हैं। यह प्रत्येक ब्राउज़र विंडो में वेबसाइट के अनुसार टैब व्यवस्थित करता है और आपकी सभी विंडो के टैब को एक केंद्रित नए-टैब कार्यक्षेत्र में एकत्र करता है।
पृष्ठ जल्दी खोजें, डुप्लिकेट हटाएँ, टैब बाद के लिए सहेजें, महत्वपूर्ण टेक्स्ट कैप्चर करें, और ब्राउज़र को आसानी से प्रबंधित रखें।
मुख्य सुविधाएँ
प्रत्येक Chrome विंडो में वेबसाइट डोमेन के अनुसार टैब समूहित करें
कई ब्राउज़र विंडो में टैब देखें और उनके बीच जाएँ
डुप्लिकेट वेब पृष्ठ खोजें और हटाएँ
कतार और आर्काइव दृश्य के साथ बाद में पढ़ने के लिए पृष्ठ सहेजें
वैकल्पिक: नए खोले टैब स्वतः व्यवस्थित करें; डिफ़ॉल्ट रूप से बंद
वैकल्पिक: Chrome की मूल मेमोरी-बचत API से निष्क्रिय टैब छोड़ें; डिफ़ॉल्ट रूप से बंद
Google, Baidu और कस्टम वेबसाइटों के लिए त्वरित लिंक
स्थानीय विकास परिवेश अलग करने के लिए localhost पोर्ट दिखाएँ
अनदेखे डोमेन, अवरुद्ध डोमेन, समूहीकरण नियम, थीम और एक्सेंट रंग कॉन्फ़िगर करें
नए-टैब कमांड सेंटर में समूहित टैब, त्वरित लिंक, सहेजे पृष्ठ, क्लिपबोर्ड इतिहास और सेटिंग देखें
अंग्रेज़ी और सरलीकृत चीनी के बीच स्विच करें
चयन क्लिपबोर्ड
सामान्य HTTP या HTTPS वेब पृष्ठों पर टेक्स्ट चुनें
Tabloom चयन पैलेट से हाइलाइटर रंग चुनें
चयनित टेक्स्ट स्वतः कॉपी और स्थानीय रूप से सहेजें
उसी पृष्ठ पर वापस आने पर URL, XPath और टेक्स्ट संदर्भ से सहेजे हाइलाइट पुनर्स्थापित करें
आज, कल या विशिष्ट तिथियों के अनुसार क्लिपबोर्ड इतिहास देखें
रिकॉर्ड हटाएँ, हटाना पूर्ववत करें, या मूल स्रोत पृष्ठ खोलें
किसी भी सहेजे चयन को एक क्लिक में फिर कॉपी करें
पाँच महत्वपूर्ण चयन तक पिन करें
सहेजे चयनों में निजी नोट जोड़ें
चयनित टेक्स्ट को पृष्ठ शीर्षक और स्रोत URL के साथ कॉपी करें
क्लिपबोर्ड रिकॉर्ड Markdown या JSON के रूप में निर्यात करें
नए-टैब होमपेज से सीधे क्लिपबोर्ड इतिहास देखें और प्रबंधित करें
नियंत्रण पैनल से चयन क्लिपबोर्ड चालू या बंद करें
हाइलाइट पुनर्स्थापना सर्वोत्तम प्रयास है। यदि कोई वेबसाइट सामग्री या संरचना काफी बदल दे तो यह काम न करे। चयन क्लिपबोर्ड प्रतिबंधित Chrome पृष्ठों, इनपुट फ़ील्ड, टेक्स्टएरिया या संपादन योग्य क्षेत्रों पर नहीं चलता।
Tabloom क्यों स्थापित करें?
Tabloom भीड़भरे ब्राउज़र विंडो में खोजने और पृष्ठों को मैन्युअल व्यवस्थित करने में लगने वाला समय घटाता है। नया-टैब कमांड सेंटर सक्रिय टैब, सहेजे पृष्ठ, त्वरित लिंक, क्लिपबोर्ड रिकॉर्ड और सेटिंग के लिए एक जगह देता है।
चयन क्लिपबोर्ड शोध, विकास, लेखन, अध्ययन और रोज़ाना ब्राउज़िंग के लिए उपयोगी है। उपयोगी अंश कैप्चर करें, हाइलाइट करें, नोट जोड़ें, पिन करें, बाद में फिर कॉपी करें, या मूल पृष्ठ पर लौटें।
सभी मुख्य तर्क Chrome के अंदर स्थानीय रूप से चलते हैं। Tabloom बाहरी बैकएंड का उपयोग नहीं करता और आपका ब्राउज़िंग इतिहास, टैब शीर्षक, URL या क्लिपबोर्ड रिकॉर्ड डेवलपर को नहीं भेजता।
सेटिंग और सहेजे पृष्ठ Chrome स्टोरेज उपयोग करते हैं। क्लिपबोर्ड रिकॉर्ड स्थानीय ब्राउज़र स्टोरेज में रहते हैं, 500 रिकॉर्ड तक सीमित हैं, और Chrome Sync से सिंक नहीं होते। Markdown और JSON निर्यात आपके ब्राउज़र में स्थानीय रूप से बनते हैं।
Tabloom आपके व्यक्तिगत डेटा पर नियंत्रण छोड़े बिना ब्राउज़िंग व्यवस्थित करने में मदद करता है।"""

ID_FULL = """Tabloom | Pengatur Tab
Tabloom adalah ekstensi manajemen tab Chrome untuk orang yang bekerja dengan puluhan tab. Ekstensi ini mengatur tab menurut situs di setiap jendela browser dan mengumpulkan tab dari semua jendela Anda dalam ruang kerja tab baru yang terfokus.
Temukan halaman dengan cepat, hapus duplikat, simpan tab untuk nanti, tangkap teks penting, dan kelola browser dengan lebih mudah.
Fitur inti
Kelompokkan tab menurut domain situs di setiap jendela Chrome
Lihat dan lompat antar tab di beberapa jendela browser
Deteksi dan hapus halaman web duplikat
Simpan halaman untuk dibaca nanti dengan antrean dan arsip
Opsional: atur tab yang baru dibuka secara otomatis; nonaktif secara default
Opsional: buang tab menganggur dengan API hemat memori bawaan Chrome; nonaktif secara default
Gunakan tautan cepat untuk Google, Baidu, dan situs kustom
Tampilkan port localhost untuk membedakan lingkungan pengembangan lokal
Konfigurasikan domain diabaikan, domain diblokir, aturan pengelompokan, tema, dan warna aksen
Gunakan pusat perintah tab baru untuk tab terkelompok, tautan cepat, halaman tersimpan, riwayat papan klip, dan pengaturan
Beralih antara bahasa Inggris dan Tionghoa Sederhana
Papan klip seleksi
Pilih teks di halaman web HTTP atau HTTPS biasa
Pilih warna sorotan dari palet seleksi Tabloom
Salin dan simpan teks terpilih secara otomatis di lokal
Pulihkan sorotan tersimpan saat mengunjungi ulang halaman yang sama dengan URL, XPath, dan konteks teks
Tinjau riwayat papan klip menurut Hari Ini, Kemarin, atau tanggal tertentu
Hapus rekaman, batalkan penghapusan, atau buka halaman sumber
Salin ulang seleksi tersimpan dengan satu klik
Sematkan hingga lima seleksi penting
Tambahkan catatan pribadi ke seleksi tersimpan
Salin teks terpilih bersama judul halaman dan URL sumber
Ekspor rekaman papan klip sebagai Markdown atau JSON
Lihat dan kelola riwayat papan klip langsung dari beranda tab baru
Aktifkan atau nonaktifkan papan klip seleksi dari panel kontrol
Pemulihan sorotan bersifat upaya terbaik. Mungkin tidak berfungsi jika situs mengubah konten atau strukturnya secara signifikan. Papan klip seleksi tidak berjalan di halaman Chrome terbatas, bidang input, textarea, atau area yang dapat diedit.
Mengapa memasang Tabloom?
Tabloom membantu mengurangi waktu mencari di jendela browser yang ramai dan mengatur halaman secara manual. Pusat perintah tab baru memberi satu tempat untuk meninjau tab aktif, halaman tersimpan, tautan cepat, rekaman papan klip, dan pengaturan.
Papan klip seleksi berguna untuk riset, pengembangan, menulis, belajar, dan penjelajahan sehari-hari. Tangkap kutipan berguna, sorot, tambahkan catatan, sematkan, salin lagi nanti, atau kembali ke halaman aslinya.
Semua logika inti berjalan secara lokal di dalam Chrome. Tabloom tidak menggunakan backend eksternal dan tidak mengirim riwayat penjelajahan, judul tab, URL, atau rekaman papan klip ke pengembang.
Pengaturan dan halaman tersimpan menggunakan penyimpanan Chrome. Rekaman papan klip tetap di penyimpanan browser lokal, dibatasi 500 rekaman, dan tidak disinkronkan lewat Chrome Sync. Ekspor Markdown dan JSON dibuat secara lokal di browser Anda.
Tabloom membantu Anda mengatur penjelajahan tanpa melepaskan kendali atas data pribadi."""

# Shorter full descriptions for remaining locales follow the same structure.
# To keep quality high while covering all Chrome Web Store locales, we provide
# complete translations for each remaining language below.


def _full_template(
    title: str,
    intro1: str,
    intro2: str,
    core_title: str,
    features: list[str],
    clip_title: str,
    clip_items: list[str],
    clip_note: str,
    why_title: str,
    why1: str,
    why2: str,
    privacy1: str,
    privacy2: str,
    privacy3: str,
) -> str:
    lines = [title, intro1, intro2, core_title, *features, clip_title, *clip_items, clip_note, why_title, why1, why2, privacy1, privacy2, privacy3]
    return "\n".join(lines)


# Remaining locales built with structured translations
def build_remaining() -> dict[str, dict]:
    data: dict[str, dict] = {}

    # Helper to pack
    def add(code: str, name: str, short: str, full: str, action: str | None = None) -> None:
        data[code] = t(name, short, full, action)

    # ---- Major already defined ----
    add("en", EN_NAME, EN_SHORT, EN_FULL)
    add("en_US", EN_NAME, EN_SHORT, EN_FULL)
    add("en_AU", EN_NAME, EN_SHORT, EN_FULL)
    add(
        "en_GB",
        EN_NAME,
        "Organise tabs by website, manage multi-window tabs, remove duplicates, save pages, and capture selected text with highlights.",
        EN_FULL.replace("Organize", "Organise").replace("organize", "organise").replace(" favor", " favour") if False else EN_FULL.replace("Organize", "Organise").replace("organize", "organise"),
    )
    # Fix en_GB full properly
    data["en_GB"] = t(
        EN_NAME,
        "Organise tabs by website, manage multi-window tabs, remove duplicates, save pages, and capture selected text with highlights.",
        EN_FULL.replace("Organize", "Organise")
        .replace("organize", "organise")
        .replace(" favor", " favour"),
    )

    add("zh_CN", "页序", "按网站整理标签页，跨窗口管理标签，去除重复页面，稍后再读，并支持选中文本高亮与本地剪贴板。", ZH_CN_FULL, "页序")
    add("zh_TW", "頁序", "依網站整理分頁，跨視窗管理分頁，移除重複頁面，稍後閱讀，並支援選取文字螢光標註與本機剪貼簿。", ZH_TW_FULL, "頁序")
    add("ja", "Tabloom", "サイト別にタブを整理し、複数ウィンドウを管理。重複削除・後で読む・選択テキストのハイライト保存に対応。", JA_FULL)
    add("ko", "Tabloom", "웹사이트별 탭 정리, 다중 창 관리, 중복 제거, 나중에 읽기, 선택 텍스트 하이라이트 저장을 지원합니다.", KO_FULL)
    add("de", "Tabloom", "Tabs nach Website ordnen, Multi-Fenster verwalten, Duplikate entfernen, Seiten speichern und Text markieren.", DE_FULL)
    add("fr", "Tabloom", "Organisez les onglets par site, gérez plusieurs fenêtres, supprimez les doublons et capturez le texte sélectionné.", FR_FULL)
    add("es", "Tabloom", "Organiza pestañas por sitio, gestiona varias ventanas, elimina duplicados y captura texto seleccionado con resaltados.", ES_FULL)
    add("es_419", "Tabloom", "Organiza pestañas por sitio, gestiona varias ventanas, elimina duplicados y captura texto seleccionado con resaltados.", ES_419_FULL)
    add("pt_BR", "Tabloom", "Organize abas por site, gerencie várias janelas, remova duplicatas e capture texto selecionado com destaques.", PT_BR_FULL)
    add("pt_PT", "Tabloom", "Organize separadores por site, gira várias janelas, remova duplicados e capture texto selecionado com destaques.", PT_PT_FULL)
    add("it", "Tabloom", "Organizza le schede per sito, gestisci più finestre, rimuovi i duplicati e cattura il testo selezionato.", IT_FULL)
    add("ru", "Tabloom", "Группируйте вкладки по сайтам, управляйте окнами, удаляйте дубликаты и сохраняйте выделенный текст с подсветкой.", RU_FULL)
    add("nl", "Tabloom", "Orden tabbladen per site, beheer meerdere vensters, verwijder duplicaten en leg geselecteerde tekst vast.", NL_FULL)
    add("pl", "Tabloom", "Porządkuj karty według witryn, zarządzaj oknami, usuwaj duplikaty i zapisuj zaznaczony tekst z podświetleniem.", PL_FULL)
    add("tr", "Tabloom", "Sekmeleri siteye göre düzenleyin, çoklu pencereleri yönetin, yinelenenleri kaldırın ve seçili metni kaydedin.", TR_FULL)
    add("vi", "Tabloom", "Sắp xếp thẻ theo trang web, quản lý nhiều cửa sổ, xóa trùng lặp và lưu văn bản đã chọn kèm đánh dấu.", VI_FULL)
    add("th", "Tabloom", "จัดแท็บตามเว็บไซต์ จัดการหลายหน้าต่าง ลบหน้าซ้ำ และบันทึกข้อความที่เลือกพร้อมไฮไลต์", TH_FULL)
    add("ar", "Tabloom", "نظّم علامات التبويب حسب الموقع، وأدر النوافذ المتعددة، وأزل التكرارات، واحفظ النص المحدد مع التمييز.", AR_FULL)
    add("hi", "Tabloom", "वेबसाइट के अनुसार टैब व्यवस्थित करें, कई विंडो प्रबंधित करें, डुप्लिकेट हटाएँ और चयनित टेक्स्ट सहेजें।", HI_FULL)
    add("id", "Tabloom", "Atur tab menurut situs, kelola banyak jendela, hapus duplikat, dan simpan teks terpilih dengan sorotan.", ID_FULL)

    # Load additional full translations from companion module content inline
    extras = EXTRA_LOCALES
    for code, payload in extras.items():
        add(code, payload["name"], payload["short"], payload["full"], payload.get("action"))

    return data


# Extra locales (full translations)
EXTRA_LOCALES: dict[str, dict] = {}


def _reg(code: str, name: str, short: str, full: str, action: str | None = None) -> None:
    EXTRA_LOCALES[code] = {
        "name": name,
        "short": short,
        "full": full,
        "action": action if action is not None else name,
    }


# Swedish
_reg(
    "sv",
    "Tabloom",
    "Ordna flikar efter webbplats, hantera flera fönster, ta bort dubbletter och spara markerad text med markeringar.",
    """Tabloom | Flikorganisatör
Tabloom är ett Chrome-tillägg för flikhantering för dig som arbetar med dussintals flikar. Det ordnar flikar efter webbplats i varje webbläsarfönster och samlar flikar från alla dina fönster i en fokuserad arbetsyta på den nya fliken.
Hitta sidor snabbt, ta bort dubbletter, spara flikar till senare, fånga viktig text och håll webbläsaren enklare att hantera.
Kärnfunktioner
Gruppera flikar efter webbplatsdomän i varje Chrome-fönster
Visa och hoppa mellan flikar i flera webbläsarfönster
Upptäck och ta bort dubblettsidor
Spara sidor att läsa senare med kö- och arkivvyer
Valfritt: organisera nya flikar automatiskt; avstängt som standard
Valfritt: kasta vilande flikar med Chromes inbyggda minnessparande API; avstängt som standard
Använd snabb länkar till Google, Baidu och egna webbplatser
Visa localhost-portar för att skilja lokala utvecklingsmiljöer
Konfigurera ignorerade domäner, blockerade domäner, grupperingsregler, teman och accentfärger
Använd kommandocentret på den nya fliken för grupperade flikar, snabb länkar, sparade sidor, urklippshistorik och inställningar
Växla mellan engelska och förenklad kinesiska
Markeringsurklipp
Markera text på vanliga HTTP- eller HTTPS-sidor
Välj överstrykningsfärg från Tablooms markeringspalett
Kopiera och spara markerad text lokalt automatiskt
Återställ sparade markeringar när du återvänder till samma sida med URL, XPath och textkontext
Granska urklippshistorik efter Idag, Igår eller specifika datum
Ta bort poster, ångra borttagningar eller öppna originalsidan
Kopiera om sparade markeringar med ett klick
Fäst upp till fem viktiga markeringar
Lägg till privata anteckningar till sparade markeringar
Kopiera markerad text tillsammans med sidtitel och käll-URL
Exportera urklipp poster som Markdown eller JSON
Visa och hantera urklippshistorik direkt från startsidan på den nya fliken
Slå på eller av markeringsurklipp från kontrollpanelen
Återställning av markeringar sker efter bästa förmåga. Det kanske inte fungerar om en webbplats ändrar innehåll eller struktur kraftigt. Markeringsurklipp körs inte på begränsade Chrome-sidor, inmatningsfält, textområden eller redigerbara områden.
Varför installera Tabloom?
Tabloom minskar tiden du lägger på att söka i överfulla fönster och ordna sidor manuellt. Kommandocentret på den nya fliken ger en plats för aktiva flikar, sparade sidor, snabb länkar, urklipp poster och inställningar.
Markeringsurklipp är användbart för research, utveckling, skrivande, studier och vardagsbrowsing. Fånga ett användbart stycke, markera det, lägg till en anteckning, fäst det, kopiera igen senare eller återvänd till originalsidan.
All kärnlogik körs lokalt i Chrome. Tabloom använder ingen extern backend och skickar inte din webbläsarhistorik, fliktitlar, URL:er eller urklipp poster till utvecklaren.
Inställningar och sparade sidor använder Chrome-lagring. Urklipp poster finns kvar i lokal webbläsarlagring, är begränsade till 500 och synkas inte via Chrome Sync. Markdown- och JSON-exporter genereras lokalt i webbläsaren.
Tabloom hjälper dig att ordna ditt surfande utan att ge upp kontrollen över dina personuppgifter.""",
)

# Danish
_reg(
    "da",
    "Tabloom",
    "Organiser faner efter websted, administrer flere vinduer, fjern dubletter, og gem markeret tekst med fremhævninger.",
    """Tabloom | Faneorganisator
Tabloom er en Chrome-udvidelse til fanestyring for dem, der arbejder med snesevis af faner. Den organiserer faner efter websted i hvert browservindue og samler faner fra alle dine vinduer i et fokuseret arbejdsområde på den nye fane.
Find sider hurtigt, fjern dubletter, gem faner til senere, fang vigtig tekst, og gør browseren lettere at administrere.
Kernefunktioner
Gruppér faner efter webstedsdomæne i hvert Chrome-vindue
Se og spring mellem faner på tværs af flere browservinduer
Find og fjern dublerede websider
Gem sider til senere læsning med kø- og arkivvisninger
Valgfrit: organisér nye faner automatisk; deaktiveret som standard
Valgfrit: kassér inaktive faner med Chromes indbyggede hukommelses-API; deaktiveret som standard
Brug hurtiglinks til Google, Baidu og tilpassede websteder
Vis localhost-porte for at skelne lokale udviklingsmiljøer
Konfigurér ignorerede domæner, blokerede domæner, grupperingsregler, temaer og accentfarver
Brug kommandocentret på den nye fane til grupperede faner, hurtiglinks, gemte sider, udklipsholderhistorik og indstillinger
Skift mellem engelsk og forenklet kinesisk
Markeringsudklipsholder
Markér tekst på almindelige HTTP- eller HTTPS-sider
Vælg overstregningsfarve fra Tablooms markeringspalet
Kopiér og gem automatisk markeret tekst lokalt
Gendan gemte fremhævninger ved genbesøg af samme side med URL, XPath og tekstkontekst
Gennemse udklipsholderhistorik efter I dag, I går eller bestemte datoer
Slet poster, fortryd sletninger, eller åbn den oprindelige side
Kopiér gemte markeringer igen med ét klik
Fastgør op til fem vigtige markeringer
Tilføj private noter til gemte markeringer
Kopiér markeret tekst sammen med sidetitel og kilde-URL
Eksportér udklipsholderposter som Markdown eller JSON
Se og administrer udklipsholderhistorik direkte fra startsiden på den nye fane
Slå markeringsudklipsholder til eller fra fra kontrolpanelet
Gendannelse af fremhævninger er bedste indsats. Det virker måske ikke, hvis et websted ændrer indhold eller struktur væsentligt. Markeringsudklipsholder kører ikke på begrænsede Chrome-sider, inputfelter, tekstområder eller redigerbare områder.
Hvorfor installere Tabloom?
Tabloom reducerer tiden brugt på at lede i overfyldte vinduer og organisere sider manuelt. Kommandocentret på den nye fane giver ét sted til aktive faner, gemte sider, hurtiglinks, udklipsholderposter og indstillinger.
Markeringsudklipsholder er nyttig til research, udvikling, skrivning, studie og daglig browsing. Fang et nyttigt afsnit, fremhæv det, tilføj en note, fastgør det, kopiér det igen senere, eller vend tilbage til den oprindelige side.
Al kernelogik kører lokalt i Chrome. Tabloom bruger ingen ekstern backend og sender ikke din browserhistorik, fanetitler, URL’er eller udklipsholderposter til udvikleren.
Indstillinger og gemte sider bruger Chrome-lager. Udklipsholderposter forbliver i lokal browserlagring, er begrænset til 500 og synkroniseres ikke via Chrome Sync. Markdown- og JSON-eksporter genereres lokalt i browseren.
Tabloom hjælper dig med at organisere din browsing uden at give afkald på kontrollen over dine personlige data.""",
)

# Norwegian
_reg(
    "no",
    "Tabloom",
    "Organiser faner etter nettsted, administrer flere vinduer, fjern duplikater og lagre markert tekst med uthevinger.",
    """Tabloom | Faneorganisator
Tabloom er en Chrome-utvidelse for fanestyring for deg som jobber med titalls faner. Den organiserer faner etter nettsted i hvert nettleservindu og samler faner fra alle vinduene dine i et fokusert arbeidsområde på den nye fanen.
Finn sider raskt, fjern duplikater, lagre faner til senere, fang viktig tekst og hold nettleseren enklere å administrere.
Kjernefunksjoner
Grupper faner etter nettstedsdomene i hvert Chrome-vindu
Vis og hopp mellom faner på tvers av flere nettleservinduer
Oppdag og fjern dupliserte nettsider
Lagre sider for senere lesing med kø- og arkivvisninger
Valgfritt: organiser nye faner automatisk; deaktivert som standard
Valgfritt: forkast inaktive faner med Chromes innebygde minne-API; deaktivert som standard
Bruk hurtigkoblinger til Google, Baidu og egendefinerte nettsteder
Vis localhost-porter for å skille lokale utviklingsmiljøer
Konfigurer ignorerte domener, blokkerte domener, grupperingsregler, temaer og aksentfarger
Bruk kommandosenteret på den nye fanen for grupperte faner, hurtigkoblinger, lagrede sider, utklippstavlehistorikk og innstillinger
Bytt mellom engelsk og forenklet kinesisk
Markeringsutklippstavle
Marker tekst på vanlige HTTP- eller HTTPS-sider
Velg overstrekingsfarge fra Tablooms markeringspalett
Kopier og lagre markert tekst lokalt automatisk
Gjenopprett lagrede uthevinger ved nytt besøk på samme side med URL, XPath og tekstkontekst
Se utklippstavlehistorikk etter I dag, I går eller bestemte datoer
Slett oppføringer, angre slettinger eller åpne originalsiden
Kopier lagrede markeringer på nytt med ett klikk
Fest opptil fem viktige markeringer
Legg til private notater til lagrede markeringer
Kopier markert tekst sammen med sidetittel og kilde-URL
Eksporter utklippstavleoppføringer som Markdown eller JSON
Vis og administrer utklippstavlehistorikk direkte fra startsiden på den nye fanen
Slå markeringsutklippstavle av eller på fra kontrollpanelet
Gjenoppretting av uthevinger er best mulig innsats. Det fungerer kanskje ikke hvis et nettsted endrer innhold eller struktur vesentlig. Markeringsutklippstavle kjører ikke på begrensede Chrome-sider, inndatafelt, tekstområder eller redigerbare områder.
Hvorfor installere Tabloom?
Tabloom reduserer tiden brukt på å lete i overfylte vinduer og organisere sider manuelt. Kommandosenteret på den nye fanen gir ett sted for aktive faner, lagrede sider, hurtigkoblinger, utklippstavleoppføringer og innstillinger.
Markeringsutklippstavle er nyttig for research, utvikling, skriving, studier og daglig surfing. Fang et nyttig avsnitt, uthev det, legg til et notat, fest det, kopier det igjen senere eller gå tilbake til originalsiden.
All kjernelogikk kjører lokalt i Chrome. Tabloom bruker ingen ekstern backend og sender ikke nettleserhistorikk, fanetitler, URL-er eller utklippstavleoppføringer til utvikleren.
Innstillinger og lagrede sider bruker Chrome-lagring. Utklippstavleoppføringer forblir i lokal nettleserlagring, er begrenset til 500 og synkroniseres ikke via Chrome Sync. Markdown- og JSON-eksporter genereres lokalt i nettleseren.
Tabloom hjelper deg med å organisere surfeingen uten å gi fra deg kontrollen over personopplysningene dine.""",
)

# Finnish
_reg(
    "fi",
    "Tabloom",
    "Järjestä välilehdet sivustoittain, hallitse useita ikkunoita, poista kaksoiskappaleet ja tallenna valittu teksti korostuksineen.",
    """Tabloom | Välilehtien järjestäjä
Tabloom on Chrome-välilehtien hallintalaajennus niille, jotka työskentelevät kymmenien välilehtien kanssa. Se järjestää välilehdet sivustoittain jokaisessa selainikkunassa ja kokoaa kaikkien ikkunoiden välilehdet keskittyneeseen uuden välilehden työtilaan.
Löydä sivut nopeasti, poista kaksoiskappaleet, tallenna välilehtiä myöhempää varten, kaappaa tärkeää tekstiä ja pidä selain helpommin hallittavana.
Ydintoiminnot
Ryhmittele välilehdet sivuston domainin mukaan jokaisessa Chrome-ikkunassa
Tarkastele välilehtiä ja siirry niiden välillä useissa selainikkunoissa
Tunnista ja poista päällekkäiset verkkosivut
Tallenna sivuja myöhempää lukemista varten jono- ja arkistonäkymillä
Valinnainen: järjestä uudet välilehdet automaattisesti; oletuksena pois
Valinnainen: hylkää joutilaat välilehdet Chromen natiivilla muistinsäästö-APIlla; oletuksena pois
Käytä pikalinkkejä Googleen, Baiduun ja mukautettuihin sivustoihin
Näytä localhost-portit paikallisten kehitysympäristöjen erottamiseksi
Määritä ohitettavat domainit, estetyt domainit, ryhmittelysäännöt, teemat ja korostusvärit
Käytä uuden välilehden komentokeskusta ryhmiteltyihin välilehtiin, pikalinkkeihin, tallennettuihin sivuihin, leikepöydän historiaan ja asetuksiin
Vaihda englannin ja yksinkertaistetun kiinan välillä
Valintaleikepöytä
Valitse tekstiä tavallisilla HTTP- tai HTTPS-sivuilla
Valitse korostusväri Tabloomin valintapaletista
Kopioi ja tallenna valittu teksti automaattisesti paikallisesti
Palauta tallennetut korostukset palatessasi samalle sivulle URL:n, XPathin ja tekstikontekstin avulla
Tarkastele leikepöydän historiaa tänään, eilen tai tietyillä päivämäärillä
Poista tietueita, kumoa poistoja tai avaa alkuperäinen lähdesivu
Kopioi tallennettu valinta uudelleen yhdellä napsautuksella
Kiinnitä enintään viisi tärkeää valintaa
Lisää yksityisiä muistiinpanoja tallennettuihin valintoihin
Kopioi valittu teksti yhdessä sivun otsikon ja lähde-URL:n kanssa
Vie leikepöytätietueet Markdown- tai JSON-muodossa
Tarkastele ja hallitse leikepöydän historiaa suoraan uuden välilehden etusivulta
Ota valintaleikepöytä käyttöön tai poista se käytöstä ohjauspaneelista
Korostusten palautus on parhaan yrityksen varassa. Se ei välttämättä toimi, jos sivusto muuttaa sisältöä tai rakennetta olennaisesti. Valintaleikepöytä ei toimi rajoitetuilla Chrome-sivuilla, syöttökentissä, tekstialueilla tai muokattavilla alueilla.
Miksi asentaa Tabloom?
Tabloom vähentää aikaa, joka kuluu ahtaisiin selainikkunoihin etsimiseen ja sivujen manuaaliseen järjestämiseen. Uuden välilehden komentokeskus kokoaa aktiiviset välilehdet, tallennetut sivut, pikalinkit, leikepöytätietueet ja asetukset yhteen paikkaan.
Valintaleikepöytä on hyödyllinen tutkimukseen, kehitykseen, kirjoittamiseen, opiskeluun ja arjen selaamiseen. Kaappaa hyödyllinen kohta, korosta se, lisää muistiinpano, kiinnitä se, kopioi myöhemmin uudelleen tai palaa alkuperäiselle sivulle.
Kaikki ydinlogiikka toimii paikallisesti Chromessa. Tabloom ei käytä ulkoista taustapalvelua eikä lähetä selaustietojasi, välilehtien otsikoita, URL-osoitteita tai leikepöytätietueita kehittäjälle.
Asetukset ja tallennetut sivut käyttävät Chrome-tallennusta. Leikepöytätietueet pysyvät paikallisessa selaintallennuksessa, on rajoitettu 500:aan eikä synkronoida Chrome Syncillä. Markdown- ja JSON-viennit luodaan paikallisesti selaimessa.
Tabloom auttaa järjestämään selaustasi luopumatta henkilökohtaisten tietojesi hallinnasta.""",
)

# Continue remaining locales in a second file to keep this manageable —
# remaining ones are written by write_all_messages at runtime from REMAINING_JSON

REMAINING_PATH = Path(__file__).with_name("locale_remaining.json")


def messages_obj(entry: dict) -> dict:
    return {
        "extensionName": {"message": entry["name"]},
        "extensionDescription": {"message": entry["short"]},
        "extensionFullDescription": {"message": entry["full"]},
        "actionTitle": {"message": entry["action"]},
    }


def main() -> None:
    locales = build_remaining()

    # Merge remaining locales from JSON if present
    if REMAINING_PATH.exists():
        remaining = json.loads(REMAINING_PATH.read_text(encoding="utf-8"))
        for code, entry in remaining.items():
            if code not in locales:
                locales[code] = t(
                    entry["name"],
                    entry["short"],
                    entry["full"],
                    entry.get("action"),
                )

    missing = []
    for locale_dir in sorted(ROOT.iterdir()):
        if not locale_dir.is_dir():
            continue
        code = locale_dir.name
        if code not in locales:
            missing.append(code)
            continue
        out = locale_dir / "messages.json"
        payload = messages_obj(locales[code])
        out.write_text(json.dumps(payload, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        short_len = len(locales[code]["short"])
        print(f"OK {code:8} short={short_len:3}d name={locales[code]['name']!r}")

    if missing:
        print("MISSING:", ", ".join(missing))
        raise SystemExit(1)
    print(f"Wrote {len(locales)} locales.")


if __name__ == "__main__":
    main()
