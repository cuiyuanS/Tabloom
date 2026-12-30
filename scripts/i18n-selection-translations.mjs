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
  highlightPruned:
    'A page highlight was removed because its saved clip is no longer stored.',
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
    highlightPruned:
      'Se eliminó un resaltado de la página porque el recorte guardado ya no está almacenado.',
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
    highlightPruned:
      'Se quitó un resaltado de la página porque el recorte guardado ya no está almacenado.',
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
    highlightPruned:
      'Un surlignage de la page a été supprimé car l\'extrait enregistré n\'est plus conservé.',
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
    highlightPruned:
      'Um destaque da página foi removido porque o recorte salvo não está mais armazenado.',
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
    highlightPruned:
      'Um realce da página foi removido porque o recorte guardado já não está armazenado.',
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
    highlightPruned:
      'Un\'evidenziazione della pagina è stata rimossa perché il ritaglio salvato non è più archiviato.',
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
    highlightPruned:
      'Выделение на странице удалено, так как сохранённый фрагмент больше не хранится.',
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
    highlightPruned:
      'Een paginamarkering is verwijderd omdat het opgeslagen fragment niet langer wordt bewaard.',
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
    highlightPruned:
      'Wyróżnienie na stronie zostało usunięte, ponieważ zapisany fragment nie jest już przechowywany.',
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
    highlightPruned:
      'Kaydedilen kırpıntı artık saklanmadığı için sayfadaki bir vurgu kaldırıldı.',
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
    highlightPruned:
      '保存されたクリップが保持されなくなったため、ページのハイライトを削除しました。',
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
    highlightPruned:
      '저장된 클립이 더 이상 보관되지 않아 페이지 하이라이트가 제거되었습니다.',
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
    highlightPruned:
      'Sorotan halaman dihapus karena klip yang tersimpan tidak lagi disimpan.',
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
    highlightPruned:
      'Một phần tô sáng trên trang đã bị xóa vì đoạn đã lưu không còn được lưu trữ.',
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
    highlightPruned:
      '已儲存的摘錄已不再保留，頁面上的對應醒目提示已移除。',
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
    highlightPruned:
      'Eine Hervorhebung auf der Seite wurde entfernt, da der gespeicherte Ausschnitt nicht mehr vorhanden ist.',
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
    highlightPruned:
      '保存的摘录已不再存储，页面上的对应高亮已被移除。',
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
    highlightPruned:
      'Μια επισήμανση της σελίδας αφαιρέθηκε επειδή το αποθηκευμένο απόσπασμα δεν φυλάσσεται πλέον.',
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
    highlightPruned:
      'Zvýraznění na stránce bylo odebráno, protože uložený výstřižek už není uchováván.',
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
    highlightPruned:
      'En fremhævning på siden blev fjernet, fordi det gemte klip ikke længere opbevares.',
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
    highlightPruned:
      'S\'ha eliminat un ressaltat de la pàgina perquè el fragment desat ja no s\'emmagatzema.',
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
    highlightPruned:
      'تمت إزالة تظليل من الصفحة لأن المقتطف المحفوظ لم يعد مخزّنًا.',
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
    highlightPruned:
      'Оцветяване на страницата беше премахнато, защото запазеният откъс вече не се съхранява.',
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
    highlightPruned:
      'সংরক্ষিত ক্লিপ আর সংরক্ষিত না থাকায় পৃষ্ঠার একটি হাইলাইট সরানো হয়েছে।',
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
    highlightPruned:
      'የተቀመጠው ቅጂ ከእንግዲህ ስለማይከማች የገጽ ማፋፀም ተወግዷል።',
    colorNames: {
      yellow: 'ማማዝ',
      green: 'አረንጓዴ',
      blue: 'ሰማያዊ',
      pink: 'ቀወር',
      purple: 'ወራሪ',
    },
  },
  et: {
    title:
      'Tabloomi valikulõikelaual: vali värv, et esile tõsta, kopeerida ja salvestada',
    chooseColor: 'Vali esiletõstmise värv',
    pageChanged: 'Leht muutus. Palun vali tekst uuesti.',
    selectionTooLong: 'Valik on liiga pikk (maksimaalselt 5000 tähemärki)',
    highlightedCopiedSaved: '✓ Esile tõstetud, kopeeritud ja salvestatud',
    copiedSavedNoHighlight:
      '✓ Kopeeritud ja salvestatud (lehe esiletõstmine pole saadaval)',
    copiedSaveFailed: 'Kopeeritud, kuid ajalugu ei õnnestunud salvestada',
    highlightedSavedCopyFailed:
      'Esile tõstetud ja salvestatud, kuid kopeerimine ebaõnnestus',
    incomplete: 'Valikut ei õnnestunud lõpetada',
    highlightPruned:
      'Lehe esiletõst eemaldati, sest salvestatud lõiku enam ei hoita.',
    colorNames: { yellow: 'Kollane', green: 'Roheline', blue: 'Sinine', pink: 'Roosa', purple: 'Lilla' },
  },
  fa: {
    title:
      'تخته کلیپ انتخاب تabloom: رنگی را برای برجسته کردن، کپی کردن و ذخیره انتخاب کنید',
    chooseColor: 'انتخاب رنگ برجسته',
    pageChanged: 'صفحه تغییر کرد. لطفاً متن را دوباره انتخاب کنید.',
    selectionTooLong: 'انتخاب بیش از حد طولانی است (حداکثر ۵٬۰۰۰ کاراکتر)',
    highlightedCopiedSaved: '✓ برجسته، کپی و ذخیره شد',
    copiedSavedNoHighlight: '✓ کپی و ذخیره شد (برجسته‌سازی صفحه در دسترس نیست)',
    copiedSaveFailed: 'کپی شد، اما تاریخچه ذخیره نشد',
    highlightedSavedCopyFailed: 'برجسته و ذخیره شد، اما کپی ناموفق بود',
    incomplete: 'انتخاب کامل نشد',
    highlightPruned:
      'یک برجسته‌سازی صفحه حذف شد زیرا بریدهٔ ذخیره‌شده دیگر نگهداری نمی‌شود.',
    colorNames: { yellow: 'زرد', green: 'سبز', blue: 'آبی', pink: 'صورتی', purple: 'بنفش' },
  },
  fi: {
    title:
      'Tabloomin valintaleikepöytä: valitse väri korostusta, kopiointia ja tallennusta varten',
    chooseColor: 'Valitse korostusväri',
    pageChanged: 'Sivu muuttui. Valitse teksti uudelleen.',
    selectionTooLong: 'Valinta on liian pitkä (enintään 5 000 merkkiä)',
    highlightedCopiedSaved: '✓ Korostettu, kopioitu ja tallennettu',
    copiedSavedNoHighlight:
      '✓ Kopioitu ja tallennettu (sivun korostus ei käytettävissä)',
    copiedSaveFailed: 'Kopioitu, mutta historiaa ei voitu tallentaa',
    highlightedSavedCopyFailed:
      'Korostettu ja tallennettu, mutta kopiointi epäonnistui',
    incomplete: 'Valintaa ei voitu viimeistellä',
    highlightPruned:
      'Sivun korostus poistettiin, koska tallennettua leikettä ei enää säilytetä.',
    colorNames: { yellow: 'Keltainen', green: 'Vihreä', blue: 'Sininen', pink: 'Pinkki', purple: 'Violetti' },
  },
  fil: {
    title:
      'Clipboard ng pagpili ng Tabloom: piliin ang kulay para i-highlight, kopyahin, at i-save',
    chooseColor: 'Piliin ang kulay ng highlight',
    pageChanged: 'Nagbago ang pahina. Mangyaring piliin muli ang teksto.',
    selectionTooLong: 'Ang pagpili ay napakahaba (hanggang 5,000 na character)',
    highlightedCopiedSaved: '✓ Nai-highlight, nakopya, at na-save',
    copiedSavedNoHighlight:
      '✓ Kinopya at na-save (hindi magamit ang highlight ng pahina)',
    copiedSaveFailed: 'Nakopya, ngunit hindi masave ang kasaysayan',
    highlightedSavedCopyFailed:
      'Nai-highlight at na-save, ngunit ang pagkopya ay bigo',
    incomplete: 'Hindi matapos ang pagpili',
    highlightPruned:
      'Inalis ang isang highlight ng pahina dahil hindi na nakaimbak ang na-save na clip.',
    colorNames: { yellow: 'Dilaw', green: 'Berde', blue: 'Asul', pink: 'Rose', purple: 'Lila' },
  },
  gu: {
    title:
      'Tabloom પસંદગી ક્લિપબોર્ડ: હાઇલાઇટ, કૉપી અને સાચવવા માટે રંગ પસંદ કરો',
    chooseColor: 'હાઇલાઇટ રંગ પસંદ કરો',
    pageChanged: 'પૃષ્ઠ બદલાયું. કૃપા કરીને ટેક્સ્ટ ફરીથી પસંદ કરો.',
    selectionTooLong: 'પસંદગી બહુ લાંબી છે (મહત્તમ 5,000 અક્ષરો)',
    highlightedCopiedSaved: '✓ હાઇલાઇટ, કૉપી અને સાચવેલ',
    copiedSavedNoHighlight:
      '✓ કૉપી અને સાચવેલ (પૃષ્ઠ હાઇલાઇટ ઉપલબ્ધ નથી)',
    copiedSaveFailed: 'કૉપી થયું, પણ ઇતિહાસ સાચવી શકાયો નથી',
    highlightedSavedCopyFailed:
      'હાઇલાઇટ અને સાચવેલ, પણ કૉપી નિષ્ફળ ગઈ',
    incomplete: 'પસંદગી પૂર્ણ કરી શકાઈ નથી',
    highlightPruned:
      'સાચવેલી ક્લિપ હવે સંગ્રહિત ન હોવાથી પૃષ્ઠની હાઇલાઇટ દૂર કરવામાં આવી.',
    colorNames: { yellow: 'પીળો', green: 'લીલો', blue: 'વાદળી', pink: 'ગુલાબી', purple: 'જાંબલી' },
  },
  he: {
    title: 'לוח העריכה של Tabloom: בחר צבע כדי להדגיש, להעתיק ולשמור',
    chooseColor: 'בחר צבע הדגשה',
    pageChanged: 'הדף השתנה. אנא בחר את הטקסט שוב.',
    selectionTooLong: 'הבחירה ארוכה מדי (מקסימום 5,000 תווים)',
    highlightedCopiedSaved: '✓ הודגש, הועתק ונשמר',
    copiedSavedNoHighlight: '✓ הועתק ונשמר (הדגשת הדף אינה זמינה)',
    copiedSaveFailed: 'הועתק, אך לא ניתן היה לשמור את ההיסטוריה',
    highlightedSavedCopyFailed: 'הודגש ונשמר, אך ההעתקה נכשלה',
    incomplete: 'לא ניתן היה להשלים את הבחירה',
    highlightPruned:
      'הדגשה בדף הוסרה מכיוון שהקטע השמור אינו מאוחסן עוד.',
    colorNames: { yellow: 'צהוב', green: 'ירוק', blue: 'כחול', pink: 'ורוד', purple: 'סגול' },
  },
  hi: {
    title: 'Tabloom चयन क्लिपबोर्ड: हाइलाइट, कॉपी और सेव करने के लिए रंग चुनें',
    chooseColor: 'हाइलाइट रंग चुनें',
    pageChanged: 'पृष्ठ बदल गया। कृपया पाठ का पुनः चयन करें।',
    selectionTooLong: 'चयन बहुत लंबा है (अधिकतम 5,000 वर्ण)',
    highlightedCopiedSaved: '✓ हाइलाइट, कॉपी और सेव किया गया',
    copiedSavedNoHighlight: '✓ कॉपी और सेव किया गया (पृष्ठ हाइलाइट उपलब्ध नहीं)',
    copiedSaveFailed: 'कॉपी किया गया, लेकिन इतिहास सेव नहीं हो सका',
    highlightedSavedCopyFailed: 'हाइलाइट और सेव किया गया, लेकिन कॉपी विफल रही',
    incomplete: 'चयन पूरा नहीं किया जा सका',
    highlightPruned:
      'सहेजी गई क्लिप अब संग्रहीत नहीं होने के कारण पृष्ठ की एक हाइलाइट हटा दी गई।',
    colorNames: { yellow: 'पीला', green: 'हरा', blue: 'नीला', pink: 'गुलाबी', purple: 'बैंगनी' },
  },
  hr: {
    title:
      'Međuspremnik odabira Tabloom: odaberite boju za isticanje, kopiranje i spremanje',
    chooseColor: 'Odaberite boju isticanja',
    pageChanged: 'Stranica se promijenila. Molimo ponovno odaberite tekst.',
    selectionTooLong: 'Odabir je prevelik (maksimalno 5.000 znakova)',
    highlightedCopiedSaved: '✓ Istaknuto, kopirano i spremljeno',
    copiedSavedNoHighlight:
      '✓ Kopirano i spremljeno (isticanje stranice nedostupno)',
    copiedSaveFailed: 'Kopirano, ali povijest nije mogla biti spremljena',
    highlightedSavedCopyFailed:
      'Istaknuto i spremljeno, ali kopiranje nije uspjelo',
    incomplete: 'Odabir nije mogao biti dovršen',
    highlightPruned:
      'Isticanje na stranici je uklonjeno jer se spremljeni isječak više ne pohranjuje.',
    colorNames: { yellow: 'Žuta', green: 'Zelena', blue: 'Plava', pink: 'Ružičasta', purple: 'Ljubičasta' },
  },
  hu: {
    title:
      'Tabloom kijelölési vágólap: válassz színt a kiemeléshez, másoláshoz és mentéshez',
    chooseColor: 'Kiemelési szín választása',
    pageChanged: 'Az oldal megváltozott. Kérjük, jelöld ki újra a szöveget.',
    selectionTooLong: 'A kijelölés túl hosszú (legfeljebb 5 000 karakter)',
    highlightedCopiedSaved: '✓ Kiemelve, másolva és mentve',
    copiedSavedNoHighlight:
      '✓ Másolva és mentve (az oldal kiemelése nem érhető el)',
    copiedSaveFailed: 'Másolva, de az előzmények mentése nem sikerült',
    highlightedSavedCopyFailed:
      'Kiemelve és mentve, de a másolás nem sikerült',
    incomplete: 'A kijelölést nem sikerült befejezni',
    highlightPruned:
      'Egy kiemelés eltávolítva az oldalról, mert a mentett kivágás már nincs tárolva.',
    colorNames: { yellow: 'Sárga', green: 'Zöld', blue: 'Kék', pink: 'Rózsaszín', purple: 'Lila' },
  },
  kn: {
    title:
      'Tabloom ಆಯ್ಕೆ ಕ್ಲಿಪ್‌ಬೋರ್ಡ್: ಹೈಲೈಟ್, ಪ್ರತಿ ಮತ್ತು ಉಳಿಸಲು ಬಣ್ಣವನ್ನು ಆಯ್ಕೆಮಾಡಿ',
    chooseColor: 'ಹೈಲೈಟ್ ಬಣ್ಣವನ್ನು ಆಯ್ಕೆಮಾಡಿ',
    pageChanged: 'ಪುಟವು ಬದಲಾಗಿದೆ. ದಯವಿಟ್ಟು ಪಠ್ಯವನ್ನು ಮತ್ತೆ ಆಯ್ಕೆಮಾಡಿ.',
    selectionTooLong: 'ಆಯ್ಕೆಯು ತುಂಬಾ ಉದ್ದವಾಗಿದೆ (ಗರಿಷ್ಠ 5,000 ಅಕ್ಷರಗಳು)',
    highlightedCopiedSaved: '✓ ಹೈಲೈಟ್, ಪ್ರತಿ ಮತ್ತು ಉಳಿಸಲಾಗಿದೆ',
    copiedSavedNoHighlight: '✓ ಪ್ರತಿ ಮತ್ತು ಉಳಿಸಲಾಗಿದೆ (ಪುಟ ಹೈಲೈಟ್ ಲಭ್ಯವಿಲ್ಲ)',
    copiedSaveFailed: 'ಪ್ರತಿ ಮಾಡಲಾಗಿದೆ, ಆದರೆ ಇತಿಹಾಸವನ್ನು ಉಳಿಸಲಾಗಲಿಲ್ಲ',
    highlightedSavedCopyFailed:
      'ಹೈಲೈಟ್ ಮಾಡಿ ಉಳಿಸಲಾಗಿದೆ, ಆದರೆ ಪ್ರತಿ ವಿಫಲವಾಗಿದೆ',
    incomplete: 'ಆಯ್ಕೆಯನ್ನು ಪೂರ್ಣಗೊಳಿಸಲಾಗಲಿಲ್ಲ',
    highlightPruned:
      'ಉಳಿಸಿದ ಕ್ಲಿಪ್ ಇನ್ನು ಮುಂದೆ ಸಂಗ್ರಹವಾಗದ ಕಾರಣ ಪುಟದ ಹೈಲೈಟ್ ತೆಗೆದುಹಾಕಲಾಗಿದೆ.',
    colorNames: { yellow: 'ಹಳದಿ', green: 'ಹಸಿರು', blue: 'ನೀಲಿ', pink: 'ಗುಲಾಬಿ', purple: 'ನೇರಳೆ' },
  },
  lt: {
    title:
      'Tabloom pasirinkimo iškarpinė: pasirinkite spalvą paryškinti, kopijuoti ir išsaugoti',
    chooseColor: 'Pasirinkite paryškinimo spalvą',
    pageChanged: 'Puslapis pasikeitė. Prašome iš naujo pasirinkti tekstą.',
    selectionTooLong: 'Pasirinkimas per ilgas (daugiausia 5 000 simbolių)',
    highlightedCopiedSaved: '✓ Paryškinta, nukopijuota ir išsaugota',
    copiedSavedNoHighlight:
      '✓ Nukopijuota ir išsaugota (puslapio paryškinimas nepasiekiamas)',
    copiedSaveFailed: 'Nukopijuota, tačiau istorijos išsaugoti nepavyko',
    highlightedSavedCopyFailed:
      'Paryškinta ir išsaugota, tačiau kopijavimas nepavyko',
    incomplete: 'Nepavyko užbaigti pasirinkimo',
    highlightPruned:
      'Puslapio paryškinimas pašalintas, nes išsaugota iškarpa nebesaugoma.',
    colorNames: { yellow: 'Geltona', green: 'Žalia', blue: 'Mėlyna', pink: 'Rožinė', purple: 'Violetinė' },
  },
  lv: {
    title:
      'Tabloom izvēles starpliktuve: izvēlieties krāsu, lai izceltu, kopētu un saglabātu',
    chooseColor: 'Izvēlēties izcelšanas krāsu',
    pageChanged: 'Lapa ir mainījusies. Lūdzu, atkārtoti atlasiet tekstu.',
    selectionTooLong: 'Izvēlne ir pārāk gara (maksimāli 5 000 rakstzīmes)',
    highlightedCopiedSaved: '✓ Izceltas, kopēts un saglabāts',
    copiedSavedNoHighlight:
      '✓ Kopēts un saglabāts (lapas izcelšana nav pieejama)',
    copiedSaveFailed: 'Kopēts, bet vēsturi nevarēja saglabāt',
    highlightedSavedCopyFailed:
      'Izceltas un saglabāts, bet kopēšana neizdevās',
    incomplete: 'Nevarēja pabeigt izvēli',
    highlightPruned:
      'Lapas izcēlums tika noņemts, jo saglabātais izgriezums vairs netiek glabāts.',
    colorNames: { yellow: 'Dzeltena', green: 'Zaļa', blue: 'Zila', pink: 'Rozā', purple: 'Violeta' },
  },
  ml: {
    title:
      'Tabloom തിരഞ്ഞെടുപ്പ് ക്ലിപ്പ്ബോർഡ്: ഹൈലൈറ്റ് ചെയ്യാനും പകർത്താനും സംരക്ഷിക്കാനും നിറം തിരഞ്ഞെടുക്കുക',
    chooseColor: 'ഹൈലൈറ്റ് നിറം തിരഞ്ഞെടുക്കുക',
    pageChanged: 'പേജ് മാറി. ദയവായി വീണ്ടും വാചകം തിരഞ്ഞെടുക്കുക.',
    selectionTooLong: 'തിരഞ്ഞെടുപ്പ് വളരെ നീളം (പരമാവധി 5,000 അക്ഷരങ്ങൾ)',
    highlightedCopiedSaved: '✓ ഹൈലൈറ്റ് ചെയ്തു, പകർത്തി, സംരക്ഷിച്ചു',
    copiedSavedNoHighlight:
      '✓ പകർത്തി സംരക്ഷിച്ചു (പേജ് ഹൈലൈറ്റ് ലഭ്യമല്ല)',
    copiedSaveFailed: 'പകർത്തി, പക്ഷേ ചരിത്രം സംരക്ഷിക്കാനായില്ല',
    highlightedSavedCopyFailed:
      'ഹൈലൈറ്റ് ചെയ്ത് സംരക്ഷിച്ചു, പക്ഷേ പകർത്തൽ പരാജയപ്പെട്ടു',
    incomplete: 'തിരഞ്ഞെടുപ്പ് പൂർത്തിയാക്കാനായില്ല',
    highlightPruned:
      'സംരക്ഷിച്ച ക്ലിപ്പ് ഇനി സൂക്ഷിക്കാത്തതിനാൽ പേജിലെ ഒരു ഹൈലൈറ്റ് നീക്കം ചെയ്തു.',
    colorNames: { yellow: 'മഞ്ഞ', green: 'പച്ച', blue: 'നീല', pink: 'പിങ്ക്', purple: 'പർപ്പിൾ' },
  },
  mr: {
    title: 'Tabloom निवड क्लिपबोर्ड: हायलाइट, कॉपी आणि जतन करण्यासाठी रंग निवडा',
    chooseColor: 'हायलाइट रंग निवडा',
    pageChanged: 'पृष्ठ बदलले. कृपया पुन्हा मजकूर निवडा.',
    selectionTooLong: 'निवड खूप मोठी आहे (कमाल 5,000 वर्ण)',
    highlightedCopiedSaved: '✓ हायलाइट, कॉपी आणि जतन केले',
    copiedSavedNoHighlight: '✓ कॉपी आणि जतन केले (पृष्ठ हायलाइट उपलब्ध नाही)',
    copiedSaveFailed: 'कॉपी केले, परंतु इतिहास जतन करता आला नाही',
    highlightedSavedCopyFailed: 'हायलाइट आणि जतन केले, परंतु कॉपी अयशस्वी झाली',
    incomplete: 'निवड पूर्ण करता आली नाही',
    highlightPruned:
      'जतन केलेली क्लिप आता संग्रहित नसल्याने पृष्ठावरील एक हायलाइट काढून टाकले गेले.',
    colorNames: { yellow: 'पिवळा', green: 'हिरवा', blue: 'नील', pink: 'गुलाबी', purple: 'जांभळा' },
  },
  ms: {
    title:
      'Papan Klip Pilihan Tabloom: pilih warna untuk menyerlahkan, menyalin dan menyimpan',
    chooseColor: 'Pilih warna serlahan',
    pageChanged: 'Halaman telah berubah. Sila pilih teks sekali lagi.',
    selectionTooLong: 'Pilihan terlalu panjang (maksimum 5,000 aksara)',
    highlightedCopiedSaved: '✓ Diserlahkan, disalin dan disimpan',
    copiedSavedNoHighlight:
      '✓ Disalin dan disimpan (serlahan halaman tidak tersedia)',
    copiedSaveFailed: 'Disalin, tetapi sejarah tidak dapat disimpan',
    highlightedSavedCopyFailed:
      'Diserlahkan dan disimpan, tetapi penyalinan gagal',
    incomplete: 'Tidak dapat melengkapkan pilihan',
    highlightPruned:
      'Serlahan halaman telah dialih keluar kerana klip yang disimpan tidak lagi tersimpan.',
    colorNames: { yellow: 'Kuning', green: 'Hijau', blue: 'Biru', pink: 'Merah jambu', purple: 'Ungu' },
  },
  no: {
    title:
      'Tabloom utvalgsutklippstavle: velg en farge for å utheve, kopiere og lagre',
    chooseColor: 'Velg uthevingsfarge',
    pageChanged: 'Siden endret seg. Velg teksten på nytt.',
    selectionTooLong: 'Utvalget er for langt (maksimalt 5 000 tegn)',
    highlightedCopiedSaved: '✓ Uthevet, kopiert og lagret',
    copiedSavedNoHighlight:
      '✓ Kopiert og lagret (sideutheving ikke tilgjengelig)',
    copiedSaveFailed: 'Kopiert, men historikken kunne ikke lagres',
    highlightedSavedCopyFailed:
      'Uthevet og lagret, men kopiering mislyktes',
    incomplete: 'Kunne ikke fullføre utvalget',
    highlightPruned:
      'En utheving på siden ble fjernet fordi det lagrede klippet ikke lenger oppbevares.',
    colorNames: { yellow: 'Gul', green: 'Grønn', blue: 'Blå', pink: 'Rosa', purple: 'Lilla' },
  },
  ro: {
    title:
      'Planșa de selecție Tabloom: alegeți o culoare pentru a evidenția, copia și salva',
    chooseColor: 'Alegeți culoarea de evidențiere',
    pageChanged: 'Pagina s-a schimbat. Vă rugăm să selectați din nou textul.',
    selectionTooLong: 'Selecția este prea lungă (maxim 5.000 de caractere)',
    highlightedCopiedSaved: '✓ Evidențiat, copiat și salvat',
    copiedSavedNoHighlight:
      '✓ Copiat și salvat (evidențierea paginii nu este disponibilă)',
    copiedSaveFailed: 'Copiat, dar istoricul nu a putut fi salvat',
    highlightedSavedCopyFailed:
      'Evidențiat și salvat, dar copierea a eșuat',
    incomplete: 'Selecția nu a putut fi finalizată',
    highlightPruned:
      'O evidențiere de pe pagină a fost eliminată deoarece decupajul salvat nu mai este stocat.',
    colorNames: { yellow: 'Galben', green: 'Verde', blue: 'Albastru', pink: 'Roz', purple: 'Mov' },
  },
  sk: {
    title:
      'Schránka výberu Tabloom: vyberte farbu na zvýraznenie, kopírovanie a uloženie',
    chooseColor: 'Vybrať farbu zvýraznenia',
    pageChanged: 'Stránka sa zmenila. Vyberte text znova.',
    selectionTooLong: 'Výber je príliš dlhý (maximálne 5 000 znakov)',
    highlightedCopiedSaved: '✓ Zvýraznené, skopírované a uložené',
    copiedSavedNoHighlight:
      '✓ Skopírované a uložené (zvýraznenie stránky nie je k dispozícii)',
    copiedSaveFailed: 'Skopírované, ale históriu sa nepodarilo uložiť',
    highlightedSavedCopyFailed:
      'Zvýraznené a uložené, ale kopírovanie zlyhalo',
    incomplete: 'Výber nebolo možné dokončiť',
    highlightPruned:
      'Zvýraznenie na stránke bolo odstránené, pretože uložený výstrižok sa už neuchováva.',
    colorNames: { yellow: 'Žltá', green: 'Zelená', blue: 'Modrá', pink: 'Ružová', purple: 'Fialová' },
  },
  sl: {
    title:
      'Tabloom odložišče izbire: izberite barvo za označevanje, kopiranje in shranjevanje',
    chooseColor: 'Izberite barvo označevanja',
    pageChanged: 'Stran se je spremenila. Ponovno izberite besedilo.',
    selectionTooLong: 'Izbira je pre dolga (največ 5.000 znakov)',
    highlightedCopiedSaved: '✓ Označeno, kopirano in shranjeno',
    copiedSavedNoHighlight:
      '✓ Kopirano in shranjeno (označevanje strani ni na voljo)',
    copiedSaveFailed: 'Kopirano, vendar zgodovine ni bilo mogoče shraniti',
    highlightedSavedCopyFailed:
      'Označeno in shranjeno, vendar kopiranje ni uspelo',
    incomplete: 'Izbora ni bilo mogoče dokončati',
    highlightPruned:
      'Označba na strani je bila odstranjena, ker shranjeni izrezek ni več shranjen.',
    colorNames: { yellow: 'Rumena', green: 'Zelena', blue: 'Modra', pink: 'Roza', purple: 'Vijolična' },
  },
  sr: {
    title:
      'Tabloom табла за селекцију: изаберите боју за истицање, копирање и чување',
    chooseColor: 'Изаберите боју истицања',
    pageChanged: 'Страница је промењена. Молимо поново изаберите текст.',
    selectionTooLong: 'Селекција је превише дуга (максимално 5.000 знакова)',
    highlightedCopiedSaved: '✓ Истакнуто, копирано и сачувано',
    copiedSavedNoHighlight:
      '✓ Копирано и сачувано (истицање странице није доступно)',
    copiedSaveFailed: 'Копирано, али историја није могла бити сачувана',
    highlightedSavedCopyFailed:
      'Истакнуто и сачувано, али копирање није успело',
    incomplete: 'Селекцију није било могуће завршити',
    highlightPruned:
      'Истицање на страници је уклоњено јер се сачувани исечак више не чува.',
    colorNames: { yellow: 'Жута', green: 'Зелена', blue: 'Плава', pink: 'Ружичаста', purple: 'Љубичаста' },
  },
  sv: {
    title: 'Tabloom urvalsurklipp: välj en färg för att markera, kopiera och spara',
    chooseColor: 'Välj markeringsfärg',
    pageChanged: 'Sidan ändrades. Välj texten igen.',
    selectionTooLong: 'Markeringen är för lång (max 5 000 tecken)',
    highlightedCopiedSaved: '✓ Markerat, kopierat och sparat',
    copiedSavedNoHighlight: '✓ Kopierat och sparat (sidmarkering ej tillgänglig)',
    copiedSaveFailed: 'Kopierat, men historiken kunde inte sparas',
    highlightedSavedCopyFailed:
      'Markerat och sparat, men kopieringen misslyckades',
    incomplete: 'Kunde inte slutföra markeringen',
    highlightPruned:
      'En markering på sidan togs bort eftersom det sparade klippet inte längre lagras.',
    colorNames: { yellow: 'Gul', green: 'Grön', blue: 'Blå', pink: 'Rosa', purple: 'Lila' },
  },
  sw: {
    title:
      'Ubao wa kunakili wa uteuzi wa Tabloom: chagua rangi ya kutaja, kunakili na kuhifadhi',
    chooseColor: 'Chagua rangi ya kutaja',
    pageChanged: 'Ukurasa umebadilika. Tafadhali chagua maandishi tena.',
    selectionTooLong: 'Uteuzi ni mrefu mno (upeo wa herufi 5,000)',
    highlightedCopiedSaved: '✓ Imetajwa, inakiliwa na kuhifadhiwa',
    copiedSavedNoHighlight:
      '✓ Imekopiwa na kuhifadhiwa (utaja wa ukurasa haupatikani)',
    copiedSaveFailed: 'Imekopiwa, lakini historia haikuweza kuhifadhiwa',
    highlightedSavedCopyFailed:
      'Imetajwa na kuhifadhiwa, lakini kunakili kumeshindwa',
    incomplete: 'Haikuweza kukamilisha uteuzi',
    highlightPruned:
      'Utaja wa ukurasa uliondolewa kwa sababu kipande kilichohifadhiwa hakihifadhiwi tena.',
    colorNames: { yellow: 'Njano', green: 'Kijani', blue: 'Buluu', pink: 'Waridi', purple: 'Zambarau' },
  },
  ta: {
    title:
      'Tabloom தேர்வு கிளிப்போர்டு: சிறப்பம்சப்படுத்த, நகலெடுக்க மற்றும் சேமிக்க நிறத்தைத் தேர்ந்தெடுக்கவும்',
    chooseColor: 'சிறப்பம்சப்படுத்தும் நிறத்தைத் தேர்ந்தெடுக்கவும்',
    pageChanged: 'பக்கம் மாறியது. தயவுசெய்து உரையை மீண்டும் தேர்ந்தெடுக்கவும்.',
    selectionTooLong: 'தேர்வு மிக நீளமானது (அதிகபட்சம் 5,000 எழுத்துகள்)',
    highlightedCopiedSaved:
      '✓ சிறப்பம்சப்படுத்தப்பட்டது, நகலெடுக்கப்பட்டது மற்றும் சேமிக்கப்பட்டது',
    copiedSavedNoHighlight:
      '✓ நகலெடுக்கப்பட்டு சேமிக்கப்பட்டது (பக்க சிறப்பம்சப்படுத்துதல் கிடைக்கவில்லை)',
    copiedSaveFailed:
      'நகலெடுக்கப்பட்டது, ஆனால் வரலாற்றைச் சேமிக்க முடியவில்லை',
    highlightedSavedCopyFailed:
      'சிறப்பம்சப்படுத்தப்பட்டு சேமிக்கப்பட்டது, ஆனால் நகலெடுப்பது தோல்வியடைந்தது',
    incomplete: 'தேர்வை முடிக்க முடியவில்லை',
    highlightPruned:
      'சேமிக்கப்பட்ட பகுதி இனி சேமிக்கப்படாததால் பக்கத்தின் ஒரு சிறப்பம்சம் அகற்றப்பட்டது.',
    colorNames: { yellow: 'மஞ்சள்', green: 'பச்சை', blue: 'நீலம்', pink: 'இளஞ்சிவப்பு', purple: 'ஊதா' },
  },
  te: {
    title:
      'Tabloom ఎంపిక క్లిప్‌బోర్డ్: హైలైట్ చేయడానికి, కాపీ చేయడానికి మరియు సేవ్ చేయడానికి రంగును ఎంచుకోండి',
    chooseColor: 'హైలైట్ రంగును ఎంచుకోండి',
    pageChanged: 'పేజీ మారింది. దయచేసి టెక్స్ట్‌ను మళ్లీ ఎంచుకోండి.',
    selectionTooLong: 'ఎంపిక చాలా పొడవుగా ఉంది (గరిష్టం 5,000 అక్షరాలు)',
    highlightedCopiedSaved: '✓ హైలైట్, కాపీ మరియు సేవ్ చేయబడింది',
    copiedSavedNoHighlight:
      '✓ కాపీ చేసి సేవ్ చేయబడింది (పేజీ హైలైట్ అందుబాటులో లేదు)',
    copiedSaveFailed: 'కాపీ చేయబడింది, కానీ చరిత్రను సేవ్ చేయలేకపోయాం',
    highlightedSavedCopyFailed:
      'హైలైట్ చేసి సేవ్ చేయబడింది, కానీ కాపీ విఫలమైంది',
    incomplete: 'ఎంపికను పూర్తి చేయలేకపోయాం',
    highlightPruned:
      'సేవ్ చేసిన క్లిప్ ఇక నిల్వ చేయబడనందున పేజీలోని ఒక హైలైట్ తీసివేయబడింది.',
    colorNames: { yellow: 'పసుపు', green: 'ఆకుపచ్చ', blue: 'నీలం', pink: 'గులాబీ', purple: 'ఊదా' },
  },
  th: {
    title:
      'คลิปบอร์ดการเลือกของ Tabloom: เลือกสีเพื่อไฮไลต์ คัดลอก และบันทึก',
    chooseColor: 'เลือกสีไฮไลต์',
    pageChanged: 'หน้าเว็บเปลี่ยนไป กรุณาเลือกข้อความใหม่อีกครั้ง',
    selectionTooLong: 'การเลือกยาวเกินไป (สูงสุด 5,000 ตัวอักษร)',
    highlightedCopiedSaved: '✓ ไฮไลต์ คัดลอก และบันทึกเรียบร้อย',
    copiedSavedNoHighlight:
      '✓ คัดลอกและบันทึกเรียบร้อย (ไม่สามารถไฮไลต์หน้าเว็บได้)',
    copiedSaveFailed: 'คัดลอกแล้ว แต่ไม่สามารถบันทึกประวัติได้',
    highlightedSavedCopyFailed: 'ไฮไลต์และบันทึกแล้ว แต่การคัดลอกล้มเหลว',
    incomplete: 'ไม่สามารถทำการเลือกให้เสร็จสิ้นได้',
    highlightPruned:
      'ไฮไลต์บนหน้าเว็บถูกลบออก เนื่องจากคลิปที่บันทึกไว้ไม่ได้ถูกจัดเก็บอีกต่อไป',
    colorNames: { yellow: 'เหลือง', green: 'เขียว', blue: 'น้ำเงิน', pink: 'ชมพู', purple: 'ม่วง' },
  },
  uk: {
    title:
      'Буфер виділення Tabloom: виберіть колір, щоб виділити, скопіювати й зберегти',
    chooseColor: 'Вибрати колір виділення',
    pageChanged: 'Сторінка змінилася. Будь ласка, виберіть текст знову.',
    selectionTooLong: 'Виділення занадто довге (максимум 5 000 символів)',
    highlightedCopiedSaved: '✓ Виділено, скопійовано й збережено',
    copiedSavedNoHighlight:
      '✓ Скопійовано й збережено (виділення сторінки недоступне)',
    copiedSaveFailed: 'Скопійовано, але історію не вдалося зберегти',
    highlightedSavedCopyFailed:
      'Виділено й збережено, але копіювання не вдалося',
    incomplete: 'Не вдалося завершити виділення',
    highlightPruned:
      'Виділення на сторінці видалено, оскільки збережений фрагмент більше не зберігається.',
    colorNames: { yellow: 'Жовтий', green: 'Зелений', blue: 'Синій', pink: 'Рожевий', purple: 'Фіолетовий' },
  },
};
