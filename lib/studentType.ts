/** Everyone who isn't a high school student: university, college and independent. False when we don't know. */
export const isPastSchool = (studentType?: string | null) => !!studentType && studentType !== "school";
