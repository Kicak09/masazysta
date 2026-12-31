/** Podział mięśni na okolice, do list i sprawdzianu. */
export const PARTS: { name: string; ids: string[] }[] = [
  { name: 'Głowa i szyja', ids: ['temporalis', 'masseter', 'frontalis', 'occipitalis', 'suboccipitales', 'splenius', 'semispinalis-capitis', 'scm', 'scaleni'] }, { name: 'Kark, łopatka i bark', ids: ['trapezius-gora', 'trapezius-srodek', 'trapezius-dol', 'levator-scapulae', 'rhomboidei', 'supraspinatus', 'infraspinatus', 'teres-minor', 'teres-major', 'latissimus', 'deltoideus', 'serratus-anterior', 'pectoralis-major', 'pectoralis-minor'] },
  { name: 'Ręka', ids: ['biceps-brachii', 'triceps', 'brachioradialis', 'extensor-carpi-radialis', 'extensor-digitorum', 'flexores-carpi', 'flexores-digitorum', 'pronator-teres', 'supinator', 'thenar', 'adductor-pollicis'] }, { name: 'Plecy i brzuch', ids: ['longissimus', 'iliocostalis', 'multifidus', 'quadratus-lumborum', 'rectus-abdominis', 'diaphragma'] },
  { name: 'Biodro i pośladek', ids: ['gluteus-maximus', 'gluteus-medius', 'gluteus-minimus', 'piriformis', 'tfl', 'iliacus', 'psoas'] }, { name: 'Udo', ids: ['rectus-femoris', 'vastus-lateralis', 'vastus-medialis', 'sartorius', 'adductores', 'biceps-femoris', 'semitendinosus'] }, { name: 'Podudzie i stopa', ids: [] },
];
export const PART = (id: string) => { const n = PARTS.findIndex((p) => p.ids.includes(id)); return n < 0 ? PARTS.length - 1 : n; };
