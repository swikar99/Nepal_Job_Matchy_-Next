export type JobLocation = { name: string; lead: string; terms: string[] };

/** `terms` include neighbourhoods, because many listings name only the area. */
export const JOB_LOCATIONS: Record<string, JobLocation> = {
  nepal: { name: "Nepal", lead: "Every open role on JOB MATCHY, from all over the country.", terms: [] },
  kathmandu: {
    name: "Kathmandu",
    lead: "Hospitality, teaching, office and creative roles across the capital.",
    terms: ["kathmandu", "ktm", "lazimpat", "baluwatar", "tripureshwor", "anamnagar", "kamalpokhari", "baneshwor", "durbar marg", "darbar marg", "thamel", "pepsicola"],
  },
  pokhara: { name: "Pokhara", lead: "Hotel, restaurant and tourism work by the lake.", terms: ["pokhara"] },
  lalitpur: {
    name: "Lalitpur",
    lead: "Office, design and training roles in Patan and around it.",
    terms: ["lalitpur", "patan", "ekantakuna", "satdobato", "jawalakhel", "pulchowk"],
  },
  bhaktapur: { name: "Bhaktapur", lead: "Factory, tourism and handicraft work in the heritage city.", terms: ["bhaktapur"] },
  chitwan: { name: "Chitwan", lead: "Hotel, safari lodge and agriculture jobs.", terms: ["chitwan", "bharatpur"] },
  biratnagar: { name: "Biratnagar", lead: "Sales, industry and office roles in the east.", terms: ["biratnagar"] },
};
