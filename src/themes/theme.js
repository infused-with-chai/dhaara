import { createTheme } from '@mantine/core'

export const nrityaTheme = createTheme({
  primaryColor: 'brand',
  colors: {
    brand: [
      '#f2f9f2',
      '#e0f0e0',
      '#bddcbd',
      '#96c796',
      '#72b372',
      '#519f51',
      '#3a8c3a',
      '#2a6e2a',
      '#1c541c',
      '#0f3b0f',
    ],
  },
  fontFamily: 'Inter, system-ui, sans-serif',
  defaultRadius: 'md',
  other: {
    beige: '#f5f0e8',
    beigeLight: '#faf7f2',
  },
  components: {
    Button: { defaultProps: { size: 'sm' } },
    Card: { defaultProps: { padding: 'md', radius: 'md', withBorder: true } },
    Select: { defaultProps: { size: 'sm' } },
    Table: { defaultProps: { striped: true, highlightOnHover: true } },
    TextInput: { defaultProps: { size: 'sm' } },
    NumberInput: { defaultProps: { size: 'sm' } },
  },
})
