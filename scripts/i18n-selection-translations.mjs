// Shared translations for the `selectionClipboard` catalog subtree.
// Single source of truth consumed by both `i18n-translate-selection.mjs`
// (applies to every catalog) and `i18n-translate.mjs` (preserves the subtree
// when the hand-authored catalogs are regenerated).

export const ENGLISH_SELECTION = {
  title:
    'Tabloom Selection Clipboard: choose a color to highlight, copy, and save',
  chooseColor: 'Choose highlight color',
  pageChanged: 'The page changed. Please select the text again.',
  selectionTooLong: 'Selection is too long (maximum 5,000 characters)',
  highlightedCopiedSaved: '✓ Highlighted, copied, and saved',
  copiedSavedNoHighlight: '✓ Copied and saved (page highlight unavailable)',
  copiedSaveFailed: 'Copied, but history could not be saved',
  highlightedSavedCopyFailed: 'Highlighted and saved, but copy failed',
  incomplete: 'Could not complete the selection',
  colorNames: {
    yellow: 'Yellow',
    green: 'Green',
    blue: 'Blue',
    pink: 'Pink',
    purple: 'Purple',
  },
};

// Languages that already carry real (non-English) translations elsewhere in
// the catalog. Every other catalog falls back to ENGLISH_SELECTION.
export const SELECTION_TRANSLATIONS = {
  es: {
    title:
      'Portapapeles de selección de Tabloom: elige un color para resaltar, copiar y guardar',
    chooseColor: 'Elegir color de resaltado',
    pageChanged: 'La página ha cambiado. Selecciona el texto de nuevo.',
    selectionTooLong: 'La selección es demasiado larga (máximo 5.000 caracteres)',
    highlightedCopiedSaved: '✓ Resaltado, copiado y guardado',
    copiedSavedNoHighlight:
      '✓ Copiado y guardado (resaltado de página no disponible)',
    copiedSaveFailed:
      'Copiado, pero no se pudo guardar en el historial',
    highlightedSavedCopyFailed:
      'Resaltado y guardado, pero no se pudo copiar',
    incomplete: 'No se pudo completar la selección',
    colorNames: {
      yellow: 'Amarillo',
      green: 'Verde',
      blue: 'Azul',
      pink: 'Rosa',
      purple: 'Morado',
    },
  },
  'es-419': {
    title:
      'Portapapeles de selección de Tabloom: elige un color para resaltar, copiar y guardar',
    chooseColor: 'Elegir color de resaltado',
    pageChanged: 'La página cambió. Selecciona el texto otra vez.',
    selectionTooLong: 'La selección es demasiado larga (máximo 5.000 caracteres)',
    highlightedCopiedSaved: '✓ Resaltado, copiado y guardado',
    copiedSavedNoHighlight:
      '✓ Copiado y guardado (el resaltado de página no está disponible)',
    copiedSaveFailed:
      'Copiado, pero no se pudo guardar en el historial',
    highlightedSavedCopyFailed:
      'Resaltado y guardado, pero no se pudo copiar',
    incomplete: 'No se pudo completar la selección',
    colorNames: {
      yellow: 'Amarillo',
      green: 'Verde',
      blue: 'Azul',
      pink: 'Rosa',
      purple: 'Morado',
    },
  },
  fr: {
    title:
      'Presse-papiers de sélection Tabloom : choisissez une couleur pour surligner, copier et enregistrer',
    chooseColor: "Choisir la couleur de surlignage",
    pageChanged:
      'La page a changé. Veuillez sélectionner à nouveau le texte.',
    selectionTooLong: 'La sélection est trop longue (maximum 5 000 caractères)',
    highlightedCopiedSaved: '✓ Surligné, copié et enregistré',
    copiedSavedNoHighlight:
      '✓ Copié et enregistré (surlignage de page indisponible)',
    copiedSaveFailed:
      "Copié, mais l'historique n'a pas pu être enregistré",
    highlightedSavedCopyFailed:
      'Surligné et enregistré, mais la copie a échoué',
    incomplete: 'Impossible de terminer la sélection',
    colorNames: {
      yellow: 'Jaune',
      green: 'Vert',
      blue: 'Bleu',
      pink: 'Rose',
      purple: 'Violet',
    },
  },
  'pt-BR': {
    title:
      'Área de transferência de seleção do Tabloom: escolha uma cor para destacar, copiar e salvar',
    chooseColor: 'Escolher cor de realce',
    pageChanged: 'A página mudou. Selecione o texto novamente.',
    selectionTooLong: 'A seleção é muito longa (máximo de 5.000 caracteres)',
    highlightedCopiedSaved: '✓ Destacado, copiado e salvo',
    copiedSavedNoHighlight: '✓ Copiado e salvo (realce de página indisponível)',
    copiedSaveFailed:
      'Copiado, mas o histórico não pôde ser salvo',
    highlightedSavedCopyFailed:
      'Destacado e salvo, mas a cópia falhou',
    incomplete: 'Não foi possível concluir a seleção',
    colorNames: {
      yellow: 'Amarelo',
      green: 'Verde',
      blue: 'Azul',
      pink: 'Rosa',
      purple: 'Roxo',
    },
  },
  'pt-PT': {
    title:
      'Área de transferência de seleção do Tabloom: escolha uma cor para realçar, copiar e guardar',
    chooseColor: 'Escolher cor de realce',
    pageChanged: 'A página alterou-se. Selecione o texto novamente.',
    selectionTooLong:
      'A seleção é demasiado longa (máximo de 5.000 caracteres)',
    highlightedCopiedSaved: '✓ Realçado, copiado e guardado',
    copiedSavedNoHighlight: '✓ Copiado e guardado (realce de página indisponível)',
    copiedSaveFailed:
      'Copiado, mas o histórico não pôde ser guardado',
    highlightedSavedCopyFailed:
      'Realçado e guardado, mas a cópia falhou',
    incomplete: 'Não foi possível concluir a seleção',
    colorNames: {
      yellow: 'Amarelo',
      green: 'Verde',
      blue: 'Azul',
      pink: 'Rosa',
      purple: 'Roxo',
    },
  },
  it: {
    title:
      "Appunti di selezione di Tabloom: scegli un colore per evidenziare, copiare e salvare",
    chooseColor: 'Scegli il colore di evidenziazione',
    pageChanged: 'La pagina è cambiata. Seleziona di nuovo il testo.',
    selectionTooLong: 'La selezione è troppo lunga (massimo 5.000 caratteri)',
    highlightedCopiedSaved: '✓ Evidenziato, copiato e salvato',
    copiedSavedNoHighlight:
      '✓ Copiato e salvato (evidenziazione pagina non disponibile)',
    copiedSaveFailed:
      'Copiato, ma la cronologia non può essere salvata',
    highlightedSavedCopyFailed:
      'Evidenziato e salvato, ma la copia non è riuscita',
    incomplete: 'Impossibile completare la selezione',
    colorNames: {
      yellow: 'Giallo',
      green: 'Verde',
      blue: 'Blu',
      pink: 'Rosa',
      purple: 'Viola',
    },
  },
  ru: {
    title:
      'Буфер выделения Tabloom: выберите цвет, чтобы выделить, скопировать и сохранить',
    chooseColor: 'Выбрать цвет выделения',
    pageChanged:
      'Страница изменилась. Пожалуйста, выделите текст снова.',
    selectionTooLong: 'Выделение слишком длинное (максимум 5 000 символов)',
    highlightedCopiedSaved: '✓ Выделено, скопировано и сохранено',
    copiedSavedNoHighlight:
      '✓ Скопировано и сохранено (выделение страницы недоступно)',
    copiedSaveFailed:
      'Скопировано, но историю не удалось сохранить',
    highlightedSavedCopyFailed:
      'Выделено и сохранено, но не удалось скопировать',
    incomplete: 'Не удалось завершить выделение',
    colorNames: {
      yellow: 'Жёлтый',
      green: 'Зелёный',
      blue: 'Синий',
      pink: 'Розовый',
      purple: 'Фиолетовый',
    },
  },
  nl: {
    title:
      'Selectie-klembord van Tabloom: kies een kleur om te markeren, kopiëren en opslaan',
    chooseColor: 'Markeringskleur kiezen',
    pageChanged:
      'De pagina is gewijzigd. Selecteer de tekst opnieuw.',
    selectionTooLong: 'De selectie is te lang (maximum 5.000 tekens)',
    highlightedCopiedSaved: '✓ Gemarkeerd, gekopieerd en opgeslagen',
    copiedSavedNoHighlight:
      '✓ Gekopieerd en opgeslagen (paginamarkering niet beschikbaar)',
    copiedSaveFailed:
      'Gekopieerd, maar de geschiedenis kon niet worden opgeslagen',
    highlightedSavedCopyFailed:
      'Gemarkeerd en opgeslagen, maar kopiëren mislukt',
    incomplete: 'De selectie kon niet worden voltooid',
    colorNames: {
      yellow: 'Geel',
      green: 'Groen',
      blue: 'Blauw',
      pink: 'Roze',
      purple: 'Paars',
    },
  },
  pl: {
    title:
      'Schowek zaznaczenia Tabloom: wybierz kolor, aby wyróżnić, skopiować i zapisać',
    chooseColor: 'Wybierz kolor wyróżnienia',
    pageChanged: 'Strona się zmieniła. Zaznacz tekst ponownie.',
    selectionTooLong: 'Zaznaczenie jest zbyt długie (maksymalnie 5 000 znaków)',
    highlightedCopiedSaved: '✓ Wyróżniono, skopiowano i zapisano',
    copiedSavedNoHighlight:
      '✓ Skopiowano i zapisano (wyróżnienie strony niedostępne)',
    copiedSaveFailed:
      'Skopiowano, ale nie można zapisać historii',
    highlightedSavedCopyFailed:
      'Wyróżniono i zapisano, ale kopiowanie nie powiodło się',
    incomplete: 'Nie można ukończyć zaznaczania',
    colorNames: {
      yellow: 'Żółty',
      green: 'Zielony',
      blue: 'Niebieski',
      pink: 'Różowy',
      purple: 'Fioletowy',
    },
  },
  tr: {
    title:
      'Tabloom Seçim Panosu: vurgulamak, kopyalamak ve kaydetmek için bir renk seçin',
    chooseColor: 'Vurgu rengi seç',
    pageChanged: 'Sayfa değişti. Lütfen metni tekrar seçin.',
    selectionTooLong: 'Seçim çok uzun (en fazla 5.000 karakter)',
    highlightedCopiedSaved: '✓ Vurgulandı, kopyalandı ve kaydedildi',
    copiedSavedNoHighlight:
      '✓ Kopyalandı ve kaydedildi (sayfa vurgusu kullanılamıyor)',
    copiedSaveFailed:
      'Kopyalandı, ancak geçmiş kaydedilemedi',
    highlightedSavedCopyFailed:
      'Vurgulandı ve kaydedildi, ancak kopyalama başarısız oldu',
    incomplete: 'Seçim tamamlanamadı',
    colorNames: {
      yellow: 'Sarı',
      green: 'Yeşil',
      blue: 'Mavi',
      pink: 'Pembe',
      purple: 'Mor',
    },
  },
  ja: {
    title: 'Tabloom 選択クリップボード: ハイライト、コピー、保存する色を選択',
    chooseColor: 'ハイライトの色を選択',
    pageChanged: 'ページが変更されました。テキストを再度選択してください。',
    selectionTooLong: '選択が長すぎます（最大 5,000 文字）',
    highlightedCopiedSaved: '✓ ハイライト、コピー、保存しました',
    copiedSavedNoHighlight:
      '✓ コピーして保存しました（ページのハイライトは利用できません）',
    copiedSaveFailed: 'コピーしましたが、履歴を保存できませんでした',
    highlightedSavedCopyFailed:
      'ハイライトして保存しましたが、コピーに失敗しました',
    incomplete: '選択を完了できませんでした',
    colorNames: {
      yellow: '黄',
      green: '緑',
      blue: '青',
      pink: 'ピンク',
      purple: '紫',
    },
  },
  ko: {
    title: 'Tabloom 선택 클립보드: 강조, 복사, 저장할 색상 선택',
    chooseColor: '강조 색상 선택',
    pageChanged: '페이지가 변경되었습니다. 텍스트를 다시 선택해 주세요.',
    selectionTooLong: '선택 항목이 너무 깁니다(최대 5,000자)',
    highlightedCopiedSaved: '✓ 강조 표시되고 복사 및 저장됨',
    copiedSavedNoHighlight:
      '✓ 복사 및 저장됨(페이지 강조 표시 사용 불가)',
    copiedSaveFailed: '복사했지만 기록을 저장하지 못했습니다',
    highlightedSavedCopyFailed:
      '강조 표시하고 저장했지만 복사에 실패했습니다',
    incomplete: '선택을 완료할 수 없습니다',
    colorNames: {
      yellow: '노랑',
      green: '초록',
      blue: '파랑',
      pink: '분홍',
      purple: '보라',
    },
  },
  id: {
    title:
      'Papan Klip Seleksi Tabloom: pilih warna untuk menyoroti, menyalin, dan menyimpan',
    chooseColor: 'Pilih warna sorotan',
    pageChanged: 'Halaman telah berubah. Pilih teks lagi.',
    selectionTooLong: 'Seleksi terlalu panjang (maksimum 5.000 karakter)',
    highlightedCopiedSaved: '✓ Disorot, disalin, dan disimpan',
    copiedSavedNoHighlight:
      '✓ Disalin dan disimpan (sorotan halaman tidak tersedia)',
    copiedSaveFailed:
      'Disalin, tetapi riwayat tidak dapat disimpan',
    highlightedSavedCopyFailed:
      'Disorot dan disimpan, tetapi penyalinan gagal',
    incomplete: 'Seleksi tidak dapat diselesaikan',
    colorNames: {
      yellow: 'Kuning',
      green: 'Hijau',
      blue: 'Biru',
      pink: 'Merah muda',
      purple: 'Ungu',
    },
  },
  vi: {
    title:
      'Bảng nháp chọn Tabloom: chọn một màu để tô sáng, sao chép và lưu',
    chooseColor: 'Chọn màu tô sáng',
    pageChanged: 'Trang đã thay đổi. Vui lòng chọn lại văn bản.',
    selectionTooLong: 'Vùng chọn quá dài (tối đa 5.000 ký tự)',
    highlightedCopiedSaved: '✓ Đã tô sáng, sao chép và lưu',
    copiedSavedNoHighlight:
      '✓ Đã sao chép và lưu (không thể tô sáng trang)',
    copiedSaveFailed:
      'Đã sao chép nhưng không thể lưu lịch sử',
    highlightedSavedCopyFailed:
      'Đã tô sáng và lưu nhưng sao chép thất bại',
    incomplete: 'Không thể hoàn tất vùng chọn',
    colorNames: {
      yellow: 'Vàng',
      green: 'Xanh lục',
      blue: 'Xanh dương',
      pink: 'Hồng',
      purple: 'Tím',
    },
  },
  'zh-TW': {
    title: 'Tabloom 劃詞剪貼簿：選擇顏色以醒目提示、複製並儲存',
    chooseColor: '選擇醒目提示顏色',
    pageChanged: '頁面內容已變更，請重新選取文字',
    selectionTooLong: '選取範圍過長（最多 5,000 字）',
    highlightedCopiedSaved: '✓ 已醒目提示、複製並儲存',
    copiedSavedNoHighlight: '✓ 已複製並儲存（頁面醒目提示不可用）',
    copiedSaveFailed: '已複製，但無法儲存歷史紀錄',
    highlightedSavedCopyFailed: '已醒目提示並儲存，但複製失敗',
    incomplete: '無法完成選取',
    colorNames: {
      yellow: '黃色',
      green: '綠色',
      blue: '藍色',
      pink: '粉色',
      purple: '紫色',
    },
  },
  de: {
    title:
      'Tabloom-Auswahlzwischenablage: Wähle eine Farbe zum Hervorheben, Kopieren und Speichern',
    chooseColor: 'Hervorhebungsfarbe wählen',
    pageChanged:
      'Die Seite hat sich geändert. Bitte wähle den Text erneut aus.',
    selectionTooLong: 'Die Auswahl ist zu lang (maximal 5.000 Zeichen)',
    highlightedCopiedSaved: '✓ Hervorgehoben, kopiert und gespeichert',
    copiedSavedNoHighlight:
      '✓ Kopiert und gespeichert (Seitenhervorhebung nicht verfügbar)',
    copiedSaveFailed:
      'Kopiert, aber der Verlauf konnte nicht gespeichert werden',
    highlightedSavedCopyFailed:
      'Hervorgehoben und gespeichert, aber Kopieren fehlgeschlagen',
    incomplete: 'Die Auswahl konnte nicht abgeschlossen werden',
    colorNames: {
      yellow: 'Gelb',
      green: 'Grün',
      blue: 'Blau',
      pink: 'Rosa',
      purple: 'Lila',
    },
  },
  'zh-CN': {
    title: 'Tabloom 划词剪贴板：选择颜色以高亮、复制并保存',
    chooseColor: '选择高亮颜色',
    pageChanged: '页面内容已变化，请重新选择文字',
    selectionTooLong: '选区太长（最多 5000 字）',
    highlightedCopiedSaved: '✓ 已高亮、复制并保存',
    copiedSavedNoHighlight: '✓ 已复制并保存（页面高亮不可用）',
    copiedSaveFailed: '已复制，但历史保存失败',
    highlightedSavedCopyFailed: '已高亮并保存，但复制失败',
    incomplete: '操作未完成，请重试',
    colorNames: {
      yellow: '黄色',
      green: '绿色',
      blue: '蓝色',
      pink: '粉色',
      purple: '紫色',
    },
  },
  el: {
    title:
      'Πρόχειρο επιλογής Tabloom: επιλέξτε χρώμα για να επισημάνετε, αντιγράψετε και αποθηκεύσετε',
    chooseColor: 'Επιλογή χρώματος επισήμανσης',
    pageChanged: 'Η σελίδα άλλαξε. Επιλέξτε το κείμενο ξανά.',
    selectionTooLong: 'Η επιλογή είναι πολύ μεγάλη (μέγιστο 5.000 χαρακτήρες)',
    highlightedCopiedSaved: '✓ Επισημάνθηκε, αντιγράφηκε και αποθηκεύτηκε',
    copiedSavedNoHighlight:
      '✓ Αντιγράφηκε και αποθηκεύτηκε (η επισήμανση σελίδας δεν είναι διαθέσιμη)',
    copiedSaveFailed:
      'Αντιγράφηκε, αλλά δεν ήταν δυνατή η αποθήκευση του ιστορικού',
    highlightedSavedCopyFailed:
      'Επισημάνθηκε και αποθηκεύτηκε, αλλά η αντιγραφή απέτυχε',
    incomplete: 'Δεν ήταν δυνατή η ολοκλήρωση της επιλογής',
    colorNames: {
      yellow: 'Κίτρινο',
      green: 'Πράσινο',
      blue: 'Μπλε',
      pink: 'Ροζ',
      purple: 'Μοβ',
    },
  },
  cs: {
    title:
      'Schránka výběru Tabloom: vyberte barvu pro zvýraznění, zkopírování a uložení',
    chooseColor: 'Vybrat barvu zvýraznění',
    pageChanged: 'Stránka se změnila. Vyberte text znovu.',
    selectionTooLong: 'Výběr je příliš dlouhý (maximum 5 000 znaků)',
    highlightedCopiedSaved: '✓ Zvýrazněno, zkopírováno a uloženo',
    copiedSavedNoHighlight:
      '✓ Zkopírováno a uloženo (zvýraznění stránky není k dispozici)',
    copiedSaveFailed:
      'Zkopírováno, ale historii se nepodařilo uložit',
    highlightedSavedCopyFailed:
      'Zvýrazněno a uloženo, ale kopírování selhalo',
    incomplete: 'Výběr nelze dokončit',
    colorNames: {
      yellow: 'Žlutá',
      green: 'Zelená',
      blue: 'Modrá',
      pink: 'Růžová',
      purple: 'Fialová',
    },
  },
  da: {
    title:
      'Tabloom udvalsudklipsholder: vælg en farve for at fremhæve, kopiere og gemme',
    chooseColor: 'Vælg fremhævningsfarve',
    pageChanged: 'Siden er ændret. Vælg teksten igen.',
    selectionTooLong: 'Markeringen er for lang (maksimalt 5.000 tegn)',
    highlightedCopiedSaved: '✓ Fremhævet, kopieret og gemt',
    copiedSavedNoHighlight:
      '✓ Kopieret og gemt (sides fremhævning ikke tilgængelig)',
    copiedSaveFailed:
      'Kopieret, men historikken kunne ikke gemmes',
    highlightedSavedCopyFailed:
      'Fremhævet og gemt, men kopiering mislykkedes',
    incomplete: 'Markeringen kunne ikke fuldføres',
    colorNames: {
      yellow: 'Gul',
      green: 'Grøn',
      blue: 'Blå',
      pink: 'Lyserød',
      purple: 'Lilla',
    },
  },
  ca: {
    title:
      'Porta-retalls de selecció del Tabloom: trieu un color per ressaltar, copiar i desar',
    chooseColor: 'Trieu el color de ressaltat',
    pageChanged: 'La pàgina ha canviat. Seleccioneu el text de nou.',
    selectionTooLong: 'La selecció és massa llarga (màxim de 5.000 caràcters)',
    highlightedCopiedSaved: '✓ Ressaltat, copiat i desat',
    copiedSavedNoHighlight:
      '✓ Copiat i desat (el ressaltat de la pàgina no està disponible)',
    copiedSaveFailed:
      'Copiat, però no s\'ha pogut desar l\'historial',
    highlightedSavedCopyFailed:
      'Ressaltat i desat, però la còpia ha fallat',
    incomplete: 'No s\'ha pogut completar la selecció',
    colorNames: {
      yellow: 'Groc',
      green: 'Verd',
      blue: 'Blau',
      pink: 'Rosa',
      purple: 'Morat',
    },
  },
  ar: {
    title:
      'حافظة تحديد Tabloom: اختر لونًا لتظليل النص ونسخه وحفظه',
    chooseColor: 'اختر لون التظليل',
    pageChanged: 'تغيّرت الصفحة. يُرجى تحديد النص مرة أخرى.',
    selectionTooLong: 'التحديد طويل جدًا (الحد الأقصى 5,000 حرف)',
    highlightedCopiedSaved: '✓ تم التظليل والنسخ والحفظ',
    copiedSavedNoHighlight: '✓ تم النسخ والحفظ (تظليل الصفحة غير متاح)',
    copiedSaveFailed: 'تم النسخ، ولكن تعذّر حفظ السجل',
    highlightedSavedCopyFailed: 'تم التظليل والحفظ، ولكن فشل النسخ',
    incomplete: 'تعذّر إكمال التحديد',
    colorNames: {
      yellow: 'أصفر',
      green: 'أخضر',
      blue: 'أزرق',
      pink: 'وردي',
      purple: 'بنفسجي',
    },
  },
  bg: {
    title:
      'Клипборд за селекция на Tabloom: изберете цвят, за да оцветите, копирате и запазите',
    chooseColor: 'Изберете цвят за оцветяване',
    pageChanged: 'Страницата се промени. Моля, изберете текста отново.',
    selectionTooLong: 'Селекцията е твърде дълга (максимум 5 000 знака)',
    highlightedCopiedSaved: '✓ Оцветено, копирано и запазено',
    copiedSavedNoHighlight:
      '✓ Копирано и запазено (оцветяването на страницата не е налично)',
    copiedSaveFailed:
      'Копирано, но историята не можа да бъде запазена',
    highlightedSavedCopyFailed:
      'Оцветено и запазено, но копирането не успя',
    incomplete: 'Селекцията не може да бъде завършена',
    colorNames: {
      yellow: 'Жълт',
      green: 'Зелен',
      blue: 'Син',
      pink: 'Розов',
      purple: 'Виолетов',
    },
  },
  bn: {
    title:
      'Tabloom নির্বাচন ক্লিপবোর্ড: হাইলাইট, কপি এবং সংরক্ষণ করতে একটি রঙ বেছে নিন',
    chooseColor: 'হাইলাইট রঙ বেছে নিন',
    pageChanged:
      'পৃষ্ঠাটি পরিবর্তিত হয়েছে। অনুগ্রহ করে আবার পাঠ্য নির্বাচন করুন।',
    selectionTooLong: 'নির্বাচনটি খুব লম্বা (সর্বোচ্চ ৫,০০০ অক্ষর)',
    highlightedCopiedSaved: '✓ হাইলাইট, কপি এবং সংরক্ষিত হয়েছে',
    copiedSavedNoHighlight:
      '✓ কপি এবং সংরক্ষিত হয়েছে (পৃষ্ঠা হাইলাইট অনুপলব্ধ)',
    copiedSaveFailed: 'কপি করা হয়েছে, কিন্তু ইতিহাস সংরক্ষণ করা যায়নি',
    highlightedSavedCopyFailed:
      'হাইলাইট এবং সংরক্ষিত হয়েছে, কিন্তু কপি ব্যর্থ হয়েছে',
    incomplete: 'নির্বাচন সম্পূর্ণ করা যায়নি',
    colorNames: {
      yellow: 'হলুদ',
      green: 'সবুজ',
      blue: 'নীল',
      pink: 'গোলাপি',
      purple: 'বেগুনি',
    },
  },
  am: {
    title:
      'Tabloom ምርጫ ክሊፕቦርድ፡ ለማፋፀም፣ ለማቅዳት እና ለማስቀመጥ ቀለም ይምረጡ',
    chooseColor: 'የማፋፀም ቀለም ይምረጡ',
    pageChanged: 'ገጹ ተቀይሯል። እባክዎ ጽሑፉን እንደገና ይምረጡ።',
    selectionTooLong: 'ምርጫው ረዝም ነው (ከፍተኛው 5,000 ቁምፊዎች)',
    highlightedCopiedSaved: '✓ ተፈጥሯል፣ ተቀዳ እና ተቀመጠ',
    copiedSavedNoHighlight: '✓ ተቀዳ እና ተቀመጠ (የገጽ ማፋፀም አይገኝም)',
    copiedSaveFailed: 'ተቀዳው ነገር ግን ታሪኩ ሊቀመጥ አልቻለም',
    highlightedSavedCopyFailed: 'ተፈጥሯል እና ተቀመጠ፣ ነገር ግን ማቅዳት አልተሳካም',
    incomplete: 'ምርጫውን ማጠናከር አልተቻለም',
    colorNames: {
      yellow: 'ማማዝ',
      green: 'አረንጓዴ',
      blue: 'ሰማያዊ',
      pink: 'ቀወር',
      purple: 'ወራሪ',
    },
  },
};
