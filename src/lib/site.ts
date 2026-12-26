// Fixed details about the site. Projects, experience and skills live in the database.
export const site = {
  name: 'Mohit Raghav',
  url: 'https://mohitraghav1318.vercel.app',
  email: 'mohitraghav911@gmail.com',
  place: 'Meerut, India',
  handle: 'mohitraghav1318',
  profiles: [
    { name: 'LinkedIn', href: 'https://www.linkedin.com/in/mohitraghav1318' },
    { name: 'GitHub', href: 'https://github.com/mohitraghav1318' },
    { name: 'X', href: 'https://x.com/mohitraghav1318' },
  ],
};

export const pages = [
  { name: 'Home', href: '/' },
  { name: 'Projects', href: '/projects' },
  { name: 'Skills', href: '/skills' },
  { name: 'Experience', href: '/experience' },
  { name: 'Contact', href: '/contact' },
];

export const photos = {
  hero: { src: '/images/me/mohit.webp', w: 780, h: 1040 },
  laptop: { src: '/images/me/laptop.webp', w: 1407, h: 938 },
  portrait: { src: '/images/me/portrait.webp', w: 704, h: 938 },
};
