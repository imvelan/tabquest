/**
 * Copy only the fields that changed in persisted settings into the editable
 * settings form. Unsaved drafts in every other field are left untouched.
 */
export const mergePersistedSettings = (currentForm, previousSettings, nextSettings) => {
    if (!currentForm) return nextSettings;
    if (!previousSettings || previousSettings === nextSettings) return currentForm;

    let changed = false;
    const merged = { ...currentForm };

    Object.keys(nextSettings).forEach((key) => {
        if (previousSettings[key] !== nextSettings[key]) {
            merged[key] = nextSettings[key];
            changed = true;
        }
    });

    return changed ? merged : currentForm;
};
