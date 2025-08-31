export interface PluralRule {
  one: string    // 1
  few: string    // 2-4
  many: string   // 5-20, 25-30, ...
  other: string  // 0, 21-24, 31-34, ...
}

export interface PluralizeOptions {
  count: number
  text: string
  rules?: PluralRule
}

export function usePluralize() {
  // Правила для разных типов окончаний
  const presetRules: Record<string, PluralRule> = {
    // Мужской род, одушевленные (участник, разработчик)
    ник: {
      one: 'ник',
      few: 'ника',
      many: 'ников',
      other: 'ников'
    },
    ик: {
      one: 'ик',
      few: 'ика',
      many: 'иков',
      other: 'иков'
    },
    // Мужской род, неодушевленные (стол, компьютер)
    consonant: {
      one: '',
      few: 'а',
      many: 'ов',
      other: 'ов'
    },
    // Женский род (задача, книга)
    а: {
      one: 'а',
      few: 'и',
      many: '',
      other: ''
    },
    я: {
      one: 'я',
      few: 'и',
      many: 'й',
      other: 'й'
    },
    // Средний род (окно, поле)
    о: {
      one: 'о',
      few: 'а',
      many: '',
      other: ''
    },
    е: {
      one: 'е',
      few: 'я',
      many: 'й',
      other: 'й'
    }
  }

  // Слова-исключения и их основы
  const exceptionBases: Record<string, string> = {
    участник: 'участ',
    разработчик: 'разработч',
    читатель: 'читател',
    учитель: 'учител',
    писатель: 'писател'
  }

  const getPluralForm = (count: number): keyof PluralRule => {
    const num = Math.abs(count)
    const lastDigit = num % 10
    const lastTwoDigits = num % 100

    if (num === 1) return 'one'
    if (lastTwoDigits >= 11 && lastTwoDigits <= 19) return 'many'
    if (lastDigit >= 2 && lastDigit <= 4) return 'few'
    return 'other'
  }

  const detectRuleByWord = (text: string): { base: string; rule: PluralRule } => {
    // Сначала проверяем исключения
    if (exceptionBases[text]) {
      return {
        base: exceptionBases[text],
        rule: presetRules.ник! // используем правило для -ник
      }
    }

    // Автоматическое определение по окончанию
    const endings = Object.keys(presetRules).sort((a, b) => b.length - a.length)

    for (const ending of endings) {
      if (text.endsWith(ending)) {
        return {
          base: text.slice(0, -ending.length),
          rule: presetRules[ending]!
        }
      }
    }

    // По умолчанию для слов без явного правила
    return {
      base: text,
      rule: presetRules.consonant!
    }
  }

  const pluralize = (options: PluralizeOptions): string => {
    const { count, text, rules } = options

    // Если переданы явные правила
    if (rules) {
      const form = getPluralForm(count)
      return `${count} ${text}${rules[form]}`
    }

    // Автоматическое определение
    const { base, rule } = detectRuleByWord(text)
    const form = getPluralForm(count)

    return `${count} ${base}${rule[form]}`
  }

  const pluralizeShort = (count: number, text: string): string => {
    return pluralize({ count, text })
  }

  return {
    pluralize,
    pluralizeShort,
    getPluralForm,
    detectRuleByWord
  }
}