import neostandard from 'neostandard'

export default neostandard({ semi: false, ignores: ['node_modules'] }).concat({
  rules: {
    '@stylistic/object-curly-spacing': 'off',
    '@stylistic/eol-last': 'off'
  }
})