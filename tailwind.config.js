import colors from 'tailwindcss/colors'

export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: { extend: {
    colors: { paper: '#FBFAF7', cream: '#F5F1E8', line: '#E3DED3', teal: { ...colors.teal, DEFAULT: '#0B5F59' }, amber: { ...colors.amber, DEFAULT: '#92500A' }, coral: '#B4232A', done: '#146C43', ink: '#12233F' },
    fontFamily: { sans: ['"Plus Jakarta Sans"', '"Noto Sans Tamil"', 'sans-serif'] }
  } },
  plugins: []
}