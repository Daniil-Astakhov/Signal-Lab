---
name: shadcn-form
description: Build a shadcn-based form wired to TanStack Query mutation, with React Hook Form + zod validation, loading states and sonner toasts. Use whenever you add a form that sends data to the backend.
---

# shadcn-form

## When to Use

- Adding a form that calls a mutation (`POST`, `PATCH`, `DELETE`).
- Refactoring an ad-hoc form (uncontrolled inputs, manual `onSubmit`) to
  the standard stack.
- Reviewing a PR that introduces a form — use this as a checklist.

Do not use for pure search/filter UI that only reads data (use TanStack
Query with `useQuery` directly; a form wrapper is overkill).

## Stack

- React Hook Form (`useForm`) as the state container.
- zod + `@hookform/resolvers/zod` for validation and types.
- TanStack Query `useMutation` for the submit call.
- `sonner` for success/error toasts.
- shadcn primitives under `src/components/ui/*` for every visual element.

## Steps

1. **Define the schema** at the top of the component (or colocated in
   `schemas.ts`):

   ```ts
   const schema = z.object({
     type: z.enum(["a", "b", "c"]),
     name: z.string().max(120).optional(),
   });
   type FormValues = z.infer<typeof schema>;
   ```

2. **Initialise the form**:

   ```ts
   const form = useForm<FormValues>({
     resolver: zodResolver(schema),
     defaultValues: { type: "a", name: "" },
   });
   ```

3. **Create the mutation**:

   ```ts
   const mutation = useMutation({
     mutationFn: (values: FormValues) => apiClientCall(values),
     onSuccess: () => { toast.success(...); qc.invalidateQueries(...); },
     onError: (err: Error) => toast.error("...", { description: err.message }),
   });
   ```

4. **Render**:
   - Wrap in a `Card` for visual grouping.
   - Each field: `<Label htmlFor="...">` + shadcn `<Input>` / `<Select>` +
     inline error text from `form.formState.errors`.
   - Submit button is `<Button type="submit" disabled={mutation.isPending}>`
     with a `Loader2` spinner when pending.

5. **Submit**:

   ```ts
   const onSubmit = form.handleSubmit((v) => mutation.mutate(v));
   ```

## Acceptance checklist

- [ ] Validation errors show inline, not as a toast.
- [ ] Button disables while the request is in flight.
- [ ] Success toast + query invalidation for affected lists.
- [ ] Error toast uses the normalized `Error.message` from `src/lib/api.ts`.
- [ ] No raw `fetch`/`axios` in the component.
- [ ] No `any`. The form values type is inferred from the zod schema.

## Anti-patterns

- Storing form state in `useState` instead of RHF.
- Validating manually with `if (!values.x) setError(...)`.
- Calling `fetch` inside `onSubmit`.
- Using a custom toast component; always use `sonner`.
