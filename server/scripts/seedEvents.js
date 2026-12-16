import Event from '../models/Event.js'

export async function seedEvents(organizer) {
  const examples = [
    [
      'Generative AI Workshop',
      'Workshop',
      'Seminar Hall, Block A',
      100,
      10,
      'Build and evaluate a small generative AI project in a guided lab. Bring a laptop.',
    ],
    [
      'Cultural Fest',
      'Cultural',
      'Open Air Theatre',
      300,
      16,
      'An evening of live music, dance and theatre from student societies across campus.',
    ],
    [
      '24-Hour Hackathon',
      'Competition',
      'Innovation Lab',
      120,
      9,
      'Work in teams to prototype a solution to a campus challenge and present it to the judges.',
    ],
    [
      'Product Building 101',
      'Talk / Seminar',
      'Seminar Hall, Block B',
      150,
      14,
      'Follow a product from its first customer interview to launch, with time for questions.',
    ],
    [
      'Robotics Lab',
      'Technical',
      'Electronics Lab',
      32,
      11,
      'Build a sensor circuit and program a small rover in pairs. Equipment is provided.',
    ],
    [
      'Intercollege Football',
      'Sports',
      'Main Ground',
      80,
      17,
      'Join the college football meet. Bring your boots and report to the field before kick-off.',
    ],
    [
      'Campus Club Meetup',
      'Other',
      'Central Lawn',
      60,
      15,
      'Meet club coordinators and find out what each student society has planned this term.',
    ],
    [
      'Open Mic Evening',
      'Cultural',
      'Auditorium',
      90,
      18,
      'A student showcase of music, poetry and spoken word.',
    ],
  ]
  for (const [i, [title, category, venue, capacity, hour, description]] of examples.entries()) {
    const date = new Date()
    date.setUTCDate(date.getUTCDate() + (i === 7 ? -7 : (i + 1) * 4))
    date.setUTCHours(hour - 6, 30, 0, 0)
    if (!(await Event.exists({ title, organizer: organizer._id }))) {
      await Event.create({
        title,
        category,
        venue,
        capacity,
        date,
        description,
        organizer: organizer._id,
        registrationDeadline: new Date(date.getTime() - 86400000),
      })
    }
  }
}
