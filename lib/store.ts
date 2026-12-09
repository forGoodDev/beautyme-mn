export interface BranchInfo {
  id: number;
  name: string;
  location: string;
  hours: string;
  openHour: number;
  openMin: number;
  closeHour: number;
  closeMin: number;
  closedDay: number | null; // 0 = Sun, 1 = Mon, ..., 4 = Thu
  note: string;
}

export const STORE = {
  name: "BeautyMe",
  shortName: "Beautyme",
  since: 2017,
  tagline:
    "Beautyme нь 2017 оноос хойш шинэлэг, чанартай гоо сайхны бүтээгдэхүүнийг хэрэглэгчдэд хүргэж байна.",
  logo: "https://cdn.zochil.shop/cc6f2e0f-5cb5-4f07-ba7f-f06b2e05124a.jpg",
  heroBanner: "https://cdn.zochil.shop/ec11160c-cb51-46ba-92da-9d29c09c1cb2.jpg",
  sourceUrl: "https://beautyme.mn",
  phone: "8958-2825",
  phoneHref: "tel:+97689582825",
  email: "mongolianbeauty707@gmail.com",
  facebookUrl: "https://www.facebook.com/mongolianbeauty1/",
  instagramUrl: "https://www.instagram.com/beautyme.ub/",
  youtubeUrl: "https://www.youtube.com/@MongolianBeauty-x9v",
  deliveryFee: 8000,
  freeDeliveryThreshold: 130000,
  deliveryWindow: "24–48 цагийн дотор хүргэнэ",
  branches: [
    {
      id: 1,
      name: "Maxmall салбар",
      location: "Maxmall худалдааны төв, 109 тоот",
      hours: "11:00 – 20:30",
      openHour: 11,
      openMin: 0,
      closeHour: 20,
      closeMin: 30,
      closedDay: null,
      note: "Өдөр бүр нээлттэй",
    },
    {
      id: 2,
      name: "Цамбагарав Номин Өнөр салбар",
      location: "Цамбагарав Номин Өнөр худалдааны төв",
      hours: "09:00 – 22:00",
      openHour: 9,
      openMin: 0,
      closeHour: 22,
      closeMin: 0,
      closedDay: null,
      note: "Өдөр бүр уртасгасан цагаар",
    },
    {
      id: 3,
      name: "Номин Седар Яармаг салбар",
      location: "Яармаг, Номин Седар худалдааны төв",
      hours: "09:00 – 21:30",
      openHour: 9,
      openMin: 0,
      closeHour: 21,
      closeMin: 30,
      closedDay: null,
      note: "Өдөр бүр нээлттэй",
    },
    {
      id: 4,
      name: "Sunday 1 Plaza салбар",
      location: "Sunday 1 Plaza, 2 давхар, 2068 тоот",
      hours: "10:30 – 20:30",
      openHour: 10,
      openMin: 30,
      closeHour: 20,
      closeMin: 30,
      closedDay: 1,
      note: "Даваа гарагт амарна",
    },
    {
      id: 5,
      name: "Алтжин Бөмбөгөр салбар",
      location: "Алтжин Бөмбөгөр, 1033 & 1048 тоот",
      hours: "10:30 – 19:30",
      openHour: 10,
      openMin: 30,
      closeHour: 19,
      closeMin: 30,
      closedDay: 4,
      note: "Пүрэв гарагт амарна",
    },
  ] as BranchInfo[],
} as const;
