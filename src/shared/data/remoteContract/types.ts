import * as z from 'zod'

import { decimal, opaqueId, timestamp, unicodeText } from './values'

export const remoteCapabilitySchema = z.enum(['configuration', 'agent'])
export type RemoteCapability = z.infer<typeof remoteCapabilitySchema>

const hostnameSchema = z
  .string()
  .max(253)
  .regex(/^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)*[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/i)
const hostSchema = z
  .union([z.ipv4(), z.ipv6().regex(/^[0-9a-f:.]+$/i), hostnameSchema])
  .transform((host) => (host.includes(':') ? new URL(`http://[${host}]`).hostname.slice(1, -1) : host.toLowerCase()))

export const directEndpointSchema = z.strictObject({
  host: hostSchema,
  port: z.number().int().min(1).max(65535),
  security: z.enum(['ws', 'wss'])
})
export type DirectEndpoint = z.infer<typeof directEndpointSchema>


export const agentUploadLimits = Object.freeze({
  fileBytes: 1024 ** 3,
  messageBytes: 2 * 1024 ** 3,
  files: 8,
  retentionMs: 24 * 60 * 60 * 1000,
  lifetimeMs: 7 * 24 * 60 * 60 * 1000,
  deviceBytes: 4 * 1024 ** 3,
  stagingBytes: 8 * 1024 ** 3
})
export const uploadMetadataSchema = z.strictObject({
  uploadId: opaqueId,
  filename: unicodeText
    .trim()
    .min(1)
    .max(255)
    .refine(
      (name) =>
        !/[\\/:*?"<>|]/.test(name) &&
        !Array.from(name).some((character) => character.charCodeAt(0) < 32 || character.charCodeAt(0) === 127) &&
        name !== '.' &&
        name !== '..' &&
        new TextEncoder().encode(name).length <= 255
    ),
  mediaType: z
    .string()
    .regex(/^[a-zA-Z0-9!#$&^_.+-]+\/[a-zA-Z0-9!#$&^_.+-]+$/)
    .max(128),
  checksumAlgorithm: z.literal('sha256').optional(),
  byteLength: z.number().int().min(0).max(agentUploadLimits.fileBytes)
})

export const uploadStateSchema = z.looseObject({
  uploadId: opaqueId,
  state: z.enum(['receiving', 'verifying', 'ready', 'failed']),
  committedOffset: decimal,
  writerEpoch: decimal,
  checksumAlgorithm: z.literal('sha256').optional(),
  sha256: z
    .string()
    .regex(/^[a-f0-9]{64}$/)
    .optional(),
  failureCode: z.enum(['CHECKSUM_MISMATCH', 'VERIFICATION_FAILED']).optional(),
  expiresAt: timestamp
})

export const attachmentDraftItemSchema = uploadMetadataSchema.extend({ attachmentId: opaqueId })
export const attachmentDraftManifestSchema = z
  .array(attachmentDraftItemSchema)
  .max(agentUploadLimits.files)
  .refine(
    (items) =>
      new Set(items.map((item) => item.attachmentId)).size === items.length &&
      new Set(items.map((item) => item.uploadId)).size === items.length &&
      items.reduce((sum, item) => sum + item.byteLength, 0) <= agentUploadLimits.messageBytes
  )
export const attachmentDraftSubmissionSchema = z.strictObject({ draftId: opaqueId, manifestRevision: decimal })
export type AgentAttachmentDraftItem = z.infer<typeof attachmentDraftItemSchema>

export const attachmentSelectionSchema = z.strictObject({
  selectionId: opaqueId,
  sessionId: opaqueId,
  sequence: decimal,
  items: attachmentDraftManifestSchema
})
export type AgentAttachmentSelection = Omit<z.infer<typeof attachmentSelectionSchema>, 'items'> & {
  messageId?: string
  items: Array<AgentAttachmentDraftItem & { upload?: z.infer<typeof uploadStateSchema> }>
}

