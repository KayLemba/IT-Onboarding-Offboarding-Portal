import * as XLSX from 'xlsx';
import { STATUS_META } from './data';
import { progress, fmtDate } from './utils';

/* Generate and download an Excel file for a single case */
export function downloadCaseXLSX(cas) {
  const wb = XLSX.utils.book_new();
  const pct = progress(cas.checklist);
  const status = STATUS_META[cas.status]?.label || cas.status;

  const header = [
    ['EXPONENT BIZOLUTION — IT DEPARTMENT'],
    [cas.type === 'onboarding' ? 'ONBOARDING REPORT' : 'OFFBOARDING REPORT'],
    [],
    ['Employee Name',   cas.employee_name],
    ['Department',      cas.department],
    ['Position',        cas.position],
    ['Email',           cas.email           || '—'],
    ['Phone',           cas.phone           || '—'],
    ['Supervisor',      cas.supervisor      || '—'],
    [cas.type === 'onboarding' ? 'Start Date' : 'Last Working Day', cas.start_date],
    ['Case Created',    fmtDate(cas.created_at)],
    ['Status',          status],
    ['Completion',      pct + '%'],
    ['Notes',           cas.notes || ''],
    [],
    ['CHECKLIST ITEMS'],
    ['#', 'Task', 'Status', 'Completed By', 'Completed Date'],
  ];

  const rows = cas.checklist.map((item, i) => [
    i + 1,
    item.label,
    item.done ? 'Completed' : 'Pending',
    item.done_by || '',
    item.done_at ? fmtDate(item.done_at) : '',
  ]);

  const ws = XLSX.utils.aoa_to_sheet([...header, ...rows]);
  ws['!cols'] = [{ wch: 5 }, { wch: 38 }, { wch: 14 }, { wch: 22 }, { wch: 18 }];

  XLSX.utils.book_append_sheet(wb, ws, cas.type === 'onboarding' ? 'Onboarding' : 'Offboarding');
  XLSX.writeFile(wb, `${cas.type}_${cas.employee_name.replace(/\s+/g, '_')}.xlsx`);
}

/* Generate and download an Excel file for ALL cases in a list (one sheet per person) */
export function downloadAllXLSX(caseList, label) {
  const wb = XLSX.utils.book_new();

  caseList.forEach((cas) => {
    const pct    = progress(cas.checklist);
    const status = STATUS_META[cas.status]?.label || cas.status;

    const header = [
      ['EXPONENT BIZOLUTION — IT DEPARTMENT'],
      [label.toUpperCase() + ' REPORT — ' + cas.employee_name],
      [],
      ['Employee Name', cas.employee_name],
      ['Department',    cas.department],
      ['Position',      cas.position],
      ['Status',        status],
      ['Completion',    pct + '%'],
      [],
      ['#', 'Task', 'Status', 'Completed By', 'Completed Date'],
    ];

    const rows = cas.checklist.map((item, i) => [
      i + 1,
      item.label,
      item.done ? 'Completed' : 'Pending',
      item.done_by || '',
      item.done_at ? fmtDate(item.done_at) : '',
    ]);

    const ws = XLSX.utils.aoa_to_sheet([...header, ...rows]);
    ws['!cols'] = [{ wch: 5 }, { wch: 38 }, { wch: 14 }, { wch: 22 }, { wch: 18 }];

    const sheetName = cas.employee_name.slice(0, 28).replace(/[*?:\\/[\]]/g, '');
    XLSX.utils.book_append_sheet(wb, ws, sheetName);
  });

  XLSX.writeFile(wb, `IT_${label}_All_Cases.xlsx`);
}
