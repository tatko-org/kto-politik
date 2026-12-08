export const electionIds = ['nrsr-2023', 'ep-2024', 'vuc-2026', 'komunalne-2026'] as const;
export type ElectionId = (typeof electionIds)[number];

export const outcomeLabels = {
  elected: 'Zvolený / zvolená',
  substitute: 'Náhradník / náhradníčka',
  withdrawn: 'Vzdanie sa alebo odvolanie kandidatúry',
  'list-withdrawn': 'Kandidátna listina vzatá späť'
} as const;

export const elections = {
  'nrsr-2023': {
    title: 'Voľby do NR SR 2023', short: 'NR SR 2023', date: '2023-09-30',
    overview: 'https://www.minv.sk/?nr23_kandidati',
    lists: 'https://www.minv.sk/?nr23-hl',
    changes: 'https://www.minv.sk/swift_data/source/verejna_sprava/volby_a_referendum/100_nr_sr/nr20_3kandidati/WNR23_Vzdanie.pdf',
    results: 'https://volby.statistics.sk/nrsr/nrsr2023/sk/mandaty_poslanci.html',
    ballot: 'https://www.minv.sk/swift_data/source/verejna_sprava/volby_a_referendum/100_nr_sr/nr20_3kandidati/',
    workbook: 'https://volby.statistics.sk/nrsr/nrsr2023/files/xlsx/NRSR2023_SK_tab07a.xlsx'
  },
  'ep-2024': {
    title: 'Voľby do Európskeho parlamentu 2024', short: 'EP 2024', date: '2024-06-08',
    overview: 'https://www.minv.sk/?ep24-kandidati1',
    lists: 'https://www.minv.sk/?ep24-kandidati3',
    changes: 'https://www.minv.sk/swift_data/source/verejna_sprava/volby_a_referendum/120_ep/ep24_kandidati/WEP24_ZmenyKL.pdf',
    results: 'https://volby.statistics.sk/ep/ep2024/sk/mandaty_poslanci.html',
    ballot: 'https://www.minv.sk/swift_data/source/verejna_sprava/volby_a_referendum/120_ep/ep24_kandidati/',
    workbook: 'https://volby.statistics.sk/ep/ep2024/files/xlsx/EP2024_SK_tab07a.xlsx'
  },
  'vuc-2026': {
    title: 'Voľby do samosprávnych krajov 2026', short: 'VÚC 2026', date: '2026-10-24',
    overview: 'https://www.minv.sk/?samosprava26-info10'
  },
  'komunalne-2026': {
    title: 'Komunálne voľby 2026', short: 'Komunálne 2026', date: '2026-10-24',
    overview: 'https://www.minv.sk/?samosprava26-info10'
  }
} as const satisfies Record<ElectionId, { title: string; short: string; date: string; overview: string; [key: string]: string }>;

export const localWorkbooks = {
  'vuc-2026': [
    { file: 'VUC26_ZZK-Predseda.xlsx', folder: '140_vuc', label: 'Predsedovia / predsedníčky VÚC', cols: { area: 0, number: 1, first: 2, last: 3, nomination: 9 } },
    { file: 'VUC26_ZZK-Poslanci.xlsx', folder: '140_vuc', label: 'Poslanci / poslankyne VÚC', cols: { area: 0, district: 1, number: 2, first: 3, last: 4, nomination: 10 } }
  ],
  'komunalne-2026': [
    { file: 'OSO26_ZZK-Starosta.xlsx', folder: '150_oso', label: 'Starostovia / primátori', cols: { area: 0, place: 1, number: 2, first: 3, last: 4, nomination: 8 } },
    { file: 'OSO26_ZZK-Poslanci.xlsx', folder: '150_oso', label: 'Poslanci / poslankyne zastupiteľstiev', cols: { area: 0, place: 1, district: 2, number: 3, first: 4, last: 5, nomination: 9 } }
  ]
} as const;

export const workbookLink = (folder: string, file: string) => `https://www.minv.sk/swift_data/source/verejna_sprava/volby_a_referendum/${folder}/${file}`;
export const officialMpProfile = (id: number) => `https://www.nrsr.sk/web/?sid=poslanci/poslanec&PoslanecID=${id}`;