// Shared by the portfolio and the public PDF. These are the individual
// earner links, so a visitor can check the name, issuer, and dates.
const badges = [
  ['Architect', '2027-09-20', 'a6856cb6-bffb-4d31-9adf-225ecef57388'],
  ['Developer', '2027-08-15', 'ab1df647-416b-4480-acf5-a8ea1c698648'],
  ['Associate', '2027-08-16', '3a98d962-db3f-4eb1-835e-de811e979c7f'],
]

const dateFormat = new Intl.DateTimeFormat('en-US', {
  month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC'
})

export const claudeBadges = badges.map(([role, expires, id]) => ({
  title: 'Claude Certified ' + role + ' - Foundations',
  issuer: 'Anthropic',
  image: '/badges/claude-' + role.toLowerCase() + '.png',
  url: 'https://www.credly.com/badges/' + id + '/public_url',
  expires,
  expiryLabel: dateFormat.format(new Date(expires)),
}))
