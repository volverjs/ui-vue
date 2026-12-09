import { ModifiersProps } from '@/props'

export const VvAvatarProps = {
    ...ModifiersProps,
    /**
     * Image src for avatar
     */
    imgSrc: String,
    /**
     * The name the avatar stands for. Without an image and without a slot the
     * avatar shows its initials, and it names the avatar for assistive
     * technologies
     */
    name: String,
}
