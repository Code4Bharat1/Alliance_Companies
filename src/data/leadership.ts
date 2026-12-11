export interface LeadershipLogo {
  src: string;
  alt: string;
  width: number;
  height: number;
}

export interface LeadershipData {
  eyebrow: string;
  name: string;
  designation: string;
  photo: string;
  bio: readonly string[];
  membershipPrefix: string;
  membershipLogos: readonly LeadershipLogo[];
}

export const leadershipData: LeadershipData = {
  eyebrow: "LEADERSHIP",
  name: "Dr. Awab Faikih",
  designation: "Chairman & Managing Director",
  photo: "C:\Users\sanika\Desktop\alliance\public\assets\Profile_image.jpeg",
  bio: [
    "Leading Alliance Group's vision across education, technology and institutional growth.",
    "From One Classroom to One Group",
  ],
  membershipPrefix: "Proud member of",
  membershipLogos: [
    { src: "/assets/BNI.jpg", alt: "BNI", width: 1920, height: 1080 },
    { src: "/assets/Rifah.png", alt: "Rifah", width: 707, height: 282 },
  ],
};

export function splitNameIntoTwoLines(fullName: string): [string, string] | [string] {
  const words = fullName.trim().split(/\s+/);
  if (words.length <= 1) return [fullName.trim()];
  const last = words[words.length - 1];
  const rest = words.slice(0, -1).join(" ");
  return [rest, last];
}

export function splitDesignationIntoTwoLines(
  designation: string
): [string, string] | [string] {
  const ampIdx = designation.indexOf("&");
  if (ampIdx !== -1) {
    const first = designation.slice(0, ampIdx + 1).trim();
    const second = designation.slice(ampIdx + 1).trim();
    if (first && second) return [first, second];
  }
  const words = designation.trim().split(/\s+/);
  if (words.length <= 1) return [designation.trim()];
  const mid = Math.ceil(words.length / 2);
  return [words.slice(0, mid).join(" "), words.slice(mid).join(" ")];
}
