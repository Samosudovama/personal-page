const SIGNS: { name: string; start: [number, number] }[] = [
   { name: "Водолей ♒", start: [1, 20] },
   { name: "Рыбы ♓", start: [2, 19] },
   { name: "Овен ♈", start: [3, 21] },
   { name: "Телец ♉", start: [4, 20] },
   { name: "Близнецы ♊", start: [5, 21] },
   { name: "Рак ♋", start: [6, 21] },
   { name: "Лев ♌", start: [7, 23] },
   { name: "Дева ♍", start: [8, 23] },
   { name: "Весы ♎", start: [9, 23] },
   { name: "Скорпион ♏", start: [10, 23] },
   { name: "Стрелец ♐", start: [11, 22] },
   { name: "Козерог ♑", start: [12, 22] },
];

export function getZodiacSign(birthDate: string): string {
   const [, m, d] = birthDate.split("-").map(Number);
   let sign = "Козерог ♑"; // до 19 января — всё ещё Козерог
   for (const s of SIGNS) {
      if (m > s.start[0] || (m === s.start[0] && d >= s.start[1])) {
         sign = s.name;
      }
   }
   return sign;
}

export function getAge(birthDate: string): number {
   const [y, m, d] = birthDate.split("-").map(Number);
   const now = new Date();
   let age = now.getFullYear() - y;
   const hasBirthdayPassed =
      now.getMonth() + 1 > m ||
      (now.getMonth() + 1 === m && now.getDate() >= d);
   if (!hasBirthdayPassed) age -= 1;
   return age;
}
