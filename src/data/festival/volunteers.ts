import type { Volunteer } from "@/types/festival";

const NAMES = [
  "Aarav Mehta","Aditi Rao","Advait Nair","Aisha Kapoor","Akash Verma","Ananya Bose","Arjun Iyer","Avni Shah","Devika Menon","Dhruv Khanna",
  "Esha Patel","Farhan Ali","Gauri Das","Ishaan Roy","Jhanvi Sethi","Kabir Anand","Kavya Reddy","Kian D'Souza","Mira Thomas","Nakul Jain",
  "Nandini Sen","Neel Bhat","Ojas Kulkarni","Pari Malhotra","Pranav Joshi","Rhea Kapoor","Ritvik Sinha","Sana Mirza","Samar Gill","Sara Fernandes",
  "Shaurya Bansal","Siya Chawla","Tara Mukherjee","Uday Rao","Vanya Pillai","Vihaan Arora","Yashika Gupta","Zoya Khan","Aditya Ghosh","Anvi Kulkarni",
  "Ira Banerjee","Kartik Rao","Meher Singh","Nikhil Das","Reva Nair","Siddharth Bose","Tanvi Shah","Varun Menon","Zain Kapoor","Aarohi Sen",
];
const VENUES = ["ven-foundry","ven-cobalt","ven-warehouse","ven-terrace","ven-bigtop","ven-signal","ven-pulse","ven-arcade","ven-garden","ven-lab"];
const SKILLS = [["guest-support"],["queue-management"],["stage-assistance"],["accessibility-support"],["registration"],["crowd-guidance"],["runner"],["first-aid-assistant"],["green-room"],["equipment-runner"]];
export const VOLUNTEERS: Volunteer[] = NAMES.map((name, index) => ({
  id: `vol-${String(index + 1).padStart(2,"0")}`,
  name,
  skills: SKILLS[index % SKILLS.length],
  shiftStartMin: index % 3 === 0 ? 8 * 60 : 10 * 60,
  shiftEndMin: index % 3 === 1 ? 22 * 60 : 24 * 60,
  day: index % 3,
  homeVenueId: VENUES[index % VENUES.length],
}));
