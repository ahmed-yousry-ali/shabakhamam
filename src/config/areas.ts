export type AreaDirection = 'شمال الرياض' | 'جنوب الرياض' | 'شرق الرياض' | 'غرب الرياض' | 'وسط الرياض';

export interface Area {
  direction: AreaDirection;
  districts: string[];
}

/** Well-known Riyadh districts by direction. Shown as text only (no per-district pages). */
export const areas: Area[] = [
  {
    direction: 'شمال الرياض',
    districts: ['النرجس', 'الملقا', 'الياسمين', 'الصحافة', 'حطين', 'العارض', 'القيروان', 'النخيل'],
  },
  {
    direction: 'شرق الرياض',
    districts: ['الروضة', 'النسيم', 'الريان', 'القدس', 'الحمراء', 'الخليج', 'الرمال', 'إشبيلية'],
  },
  {
    direction: 'غرب الرياض',
    districts: ['ظهرة لبن', 'العريجاء', 'السويدي', 'البديعة', 'نمار', 'طويق'],
  },
  {
    direction: 'جنوب الرياض',
    districts: ['الشفا', 'العزيزية', 'الدار البيضاء', 'بدر', 'المروة', 'عكاظ'],
  },
  {
    direction: 'وسط الرياض',
    districts: ['الملز', 'العليا', 'السليمانية', 'المربع', 'الوزارات', 'الديرة', 'الفوطة'],
  },
];
