/**
 * The initials of a name: the first letter of each of its first two words that
 * start with a letter or a digit, upper case. A word that starts otherwise
 * ("[bench]", "-") is skipped. A name in a script without case, where the
 * first letter of a word is the whole word or a syllable of it, keeps its
 * first two characters instead.
 * @param {string} name the name of a person, an organization or an agent
 * @returns {string} up to two characters, empty without a word to take them from
 */
export function getInitials(name?: string) {
    const words = (name ?? '')
        .trim()
        .split(/\s+/)
        .filter(word => /^[\p{L}\p{N}]/u.test(word))
    if (!words.length) {
        return ''
    }
    const first = Array.from(words[0])[0]
    const hasCase = first.toLocaleUpperCase() !== first.toLocaleLowerCase()
    if (/^\p{L}/u.test(first) && !hasCase) {
        return Array.from(words.join('')).slice(0, 2).join('')
    }
    return words
        .slice(0, 2)
        .map(word => Array.from(word)[0].toLocaleUpperCase())
        .join('')
}

/**
 * A text made comparable for a search: lower case and without accents, so
 * "nicolo" finds "Nicolò" and "ELENA" finds "Elena". The case goes first and
 * by the rules of no locale: stripped first, the dot of "İ" left an "I" that
 * a Turkish locale lowers to a dotless "ı", so "ipek" missed "İpek", and the
 * locale did the same to every "I", "ÉLODIE" folding to "elodıe".
 * @param {string} text the text to fold
 * @returns {string} the folded text
 */
export function foldForSearch(text: string) {
    return text.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '')
}
