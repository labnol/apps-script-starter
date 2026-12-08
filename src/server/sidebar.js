export const onOpen = () => {
  SpreadsheetApp.getUi().createMenu('Starter Kit').addItem('Show Gmail aliases', 'showSidebar').addToUi();
};

export const showSidebar = () => {
  const html = HtmlService.createHtmlOutputFromFile('index.html').setTitle('Google Apps Script');
  SpreadsheetApp.getUi().showSidebar(html);
};
