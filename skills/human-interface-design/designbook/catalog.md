# Reading design decisions from real interfaces

Find an operation like yours, even in a different industry. Study what the user can tell before acting and what the action leaves alone. The platform captures below link to their publishers' examples.

- [Find a reference by task](#choose-a-studio-example-for-a-visual-reference).
- [Try a lesson in another domain](#try-a-lesson-in-another-domain).
- [Study a design question in a particular screen state](#choose-a-studio-example-by-design-question).

Open [Interface Studio](examples/index.html) to use all 34 apps in Pearl. The [desktop and mobile shells](examples/mobile-shell/DESIGN.md) share the same windows and appearance setting. Use the [application family guide](workspace-families.md) or the [industry exercises](industry-studio.md) to find a workflow.

[Choose the outcome](../workflows.md#choose-the-outcome) before using the catalog. A reference is evidence, not a starter. Only for a region you choose to **Adapt**, find the corresponding item in the [component library](../library/index.html) and [install a local copy](../library/README.md#adapt-a-working-area).

## Choose a Studio example for a visual reference

Use your design question to pick an operation below. Test your prediction in the browser. A screenshot shows where a cue sits, not what the action changes. If the host or input differs, identify what remains untested. Consult another example only if it resolves that gap.

| Work to support | Open this Studio example and try the action |
| --- | --- |
| How can someone using a handheld identify one of several similar physical targets and confirm work on the right one? | [Warehouse Picking](examples/index.html#app=pick-face). Open **Pick**, choose `P00442`, and switch between `A-01-01` and `A-01-02`. The [captured handheld picking screen](../assets/worked-examples/warehouse-picking-mobile.png) shows the selected bin in the list, its separate detail, and the action that stays near the detail. |
| How can operators compare live signals without looking away from routing controls? | [Monitor Mix](examples/index.html#app=monitor-mix). Inspect the adjacent strips, selected input, and named destination while a send is disconnected. The [captured mixer workspace](../assets/worked-examples/monitor-mix-workspace.webp) shows the real app with Music selected. |
| How can a workspace hold several panes without burying the main work? | [Code Editor](examples/index.html#app=editor-workspace). Inspect the file tree, active editor groups, and panel after opening a file. |
| How can the map, the selected object, and its inspection stay related? | [Seat Booking](examples/index.html#app=seat-plan). Inspect a seat's sightline with the cart still unchanged. The [captured venue map](../assets/worked-examples/seat-booking-map.webp) shows the section choice before any seat is selected. |
| How can the operator tell two similar records apart before changing only one? | [Receipt Manager](examples/index.html#app=receipt-library). In Overview, open a possible duplicate and [compare two receipts with the same amount](receipt-library.md#keep-two-purchases-with-the-same-total). The [captured comparison](../assets/worked-examples/receipt-library-compare-originals.png) shows the printed times and receipt numbers above the decision. |
| How can someone compare two visual states of the same subject without mistaking a shift in crop for a change in the image? | [Photo Editor](examples/index.html#app=image-light). Move the split through the subject. In the [captured mobile comparison](../assets/worked-examples/image-light-before-after-mobile.webp), the split exposes the same point on both sides while the image keeps its position and scale. |
| How can someone change one amount and see its contribution to an overall total? | [Accounting](examples/index.html#app=cashbook). Open **New invoice**, change the unit price, and check the row amount and draft total without submitting. The [captured draft](../assets/worked-examples/cashbook-invoice-totals.png) keeps editable amounts aligned and the resulting total in the same work area. |
| How can someone trim a range against a time reference? | [Subtitle Editor](examples/index.html#app=subtitle-fit). Select cue 2. Drag **Selected cue end** in the waveform and check **Duration**. Item: `subtitle-fit-cue-editor-synchronized-with-media`. |
| How can someone find a moment by ear and listen to both sides of it? | In [Subtitle Editor](examples/index.html#app=subtitle-fit), seek in the signal and use **Play selected cue** for a bounded listen. Does the cue boundary cut off the context you need? [Tape transfer bench](../library/media/index.html#transfer-bench) demonstrates a shared ruler and playhead at narrow widths but has no audio output. |
| How can someone edit text to fit a fixed frame? | [Copyfit Editor](examples/index.html#app=type-proof). Use **File → Check Out** if the story is read only. Add text in **Galley** and check the frame in **Layout**. Item: `type-proof-fixed-frame-copyfit`. |
| How can someone assign a case without also changing its status? | [Support Inbox](examples/index.html#app=service-queue). In **Open**, select Noor's **Invoice export missing totals**. Use **Assign → Jules Ng** and check that the case stays open. Item: `service-queue-case-owner-and-disposition`. |
| How can someone match a row in a schedule to an object on a measured plan? | [Floor Planner](examples/index.html#app=room-plan). In **Linden apartment**, select **Chair (north)** in the furniture list. Find its selected footprint on the plan. Item: `room-plan-measured-plan-and-furniture-schedule`. |
| How can someone trace an aggregate chart value to the records behind it? | [Product Analytics](examples/index.html#app=cohort-lens). Open **Checkout health → First purchase**. Select a funnel bar and choose **View Events**. Item: `cohort-lens-event-report-evaluation-and-visualization`. |

## Try a lesson in another domain

The first column describes the local example. The other columns propose explanations and experiments, not evidence about the original designer's intent. Test the suggested relationship against your own case.

| What to inspect | Why it might help | Where to try it and what to leave behind |
| --- | --- | --- |
| [Receipt Library](receipt-library.md#when-the-summary-cannot-settle-the-decision) shows two £140 purchases with different printed numbers. | Keeping the originals at the decision may prevent a false match when summaries agree. | Compare two deliveries with equal quantities by lot number. Use aligned values, not paper images, if the codes are authoritative. |
| [Subtitle Editor](industry-studio.md#when-playback-leaves-the-edit-behind) marks the editing row and the playing row independently. | A moving cue need not look like a new typing target. | Let a dispatcher edit a later stop as the bus moves. Drop the edit mark on a passenger display with no editable stop. |
| [Monitor Mix](design-md.md#component-rationale-for-a-live-mixer) names the disconnected route while other routes stay active. | Naming both ends may distinguish a single change from a global mute. | Turn off email for one alert without silencing its other channels. A labeled checkbox can replace the cable and meter. |
| [Seat Plan](industry-studio.md#when-inspection-is-not-a-selection) opens a sightline without adding a seat. | A separate action may let people compare candidates without undoing accidental choices. | Inspect a room's equipment before adding it to a booking. Skip the 3D view when a capacity figure settles the choice. |

### When a stronger view loses the default

A workshop needs to inspect a long streak of grain, note it, visit another order and return. At 350 × 760, which view would you open first? Follow one streak across the split. Now find the next order without losing the current one.

![The same oak sample below the order list and in a taller inspection view](../assets/studies/inspection-choice.webp)

**Predict before looking below.** If more visible grain is decisive, the taller view should win. If the costly moment is checking several similar orders, can the short view keep enough grain visible while preserving the working list?

![The short view with its note cut off at the bottom, then with the full note and a distinct order picker](../assets/studies/inspection-revision.webp)

**What changed the call.** The tall view won the first comparison for following the grain. The first attempt to keep the list in reach cost the bottom of the note. The revision recovered both lines, made the current order a visible switcher and kept enlargement for long runs. That changed the recommendation for alternating orders, not the judgment about which view reveals more grain. The early pair already supported enlargement; the revision did not invent it. The dark grip separates from pale wood but should also be checked on the darkest finish.

Try the shared split in [Photo Editor](examples/index.html#app=image-light) and inspect [its implementation](examples/image-light/studio.js). These captures show an adaptation, not a history of Photo Editor. Transfer the comparison, not the wood treatment: for a long scan, first ask whether the evidence survives a shorter view at all. If it doesn't, keep the full view and change how people switch records.

## Choose a Studio example by design question

Open the given state and check the relationship in the last column. Use the example only for the question it answers. A good focus return does not establish that the same navigation, density, or palette suits your app.

| Design question | Open this state | What to observe |
| --- | --- | --- |
| Where should the eye go first while comparing changing values? | [Monitor Mix](examples/index.html#app=monitor-mix). Open **Mixer**, select Music, and inspect its meter, fader, and Broadcast send. | A stable channel arrangement supports comparison. Selection and routing cues identify the current channel and its destination without making every control equally prominent. |
| How can people tell what is staged and what has taken effect? | [Cue Desk](examples/index.html#app=cue-desk). Stage a scene in **Preview**, observe **Program**, then cut. | Preparation and commitment are distinct. Watch which state changes at each action and which stays in place. |
| What should persist when someone switches tasks? | [Art Inspection](examples/index.html#app=condition-map). Start a photo draft, visit another object, then return. | The same pin, viewport, and draft text form one working context. Switching objects does not discard that context. |
| How should tabs and panes behave when the same work is open twice? | [Code Editor](examples/index.html#app=editor-workspace). Leave an edit unsaved, split the group, then open another file in the second group. | Follow where text, focused tab, and cursor position belong. The document and each view of it do not own the same state. |
| When should a 3D gesture change the view rather than the work? | [Fold Proof](examples/index.html#app=fold-proof). Fold to 90°, orbit, then reset the camera. | The fold changes the object. Orbit and reset change only the camera. Returning to a familiar view must not undo the work. |
| When does a change in the view leave the active edit alone? | [Onion View](examples/index.html#app=onion-view). At frame 6, switch onion skins from neighboring frames to neighboring drawings. | Reference exposures change around the active drawing. Its identity and edit target stay put. |
| Which surface should be translucent, and which should stay solid? | [Interface Studio's shell](examples/index.html). Open the launcher over the desktop and compare a focused app window with the compact Home view. | Layering can show the launcher belongs to the shell. Keep the controls and text inside the working app readable over the wallpaper. |
| Where should keyboard focus return after leaving a screen? | [Orbit TV](examples/index.html#app=orbit-tv). Move with the arrows to **Folio**, open it, then press Escape. | Follow the focus indicator back to the card. Distinguish the current keyboard target from the content or playback state. |

## iOS · Navigate an outline without covering the text

![Keynote on iPhone with the selected slide above its editable outline](../assets/screenshots/ios.webp)

Find the blue slide thumbnail above the outline. Swipe across the thumbnails to reveal another slide. Tap a row in the outline to target its text. The two gestures have separate targets, and the outline keeps its width for typing. [Apple · Keynote on iPhone](https://support.apple.com/guide/keynote-iphone/tan317e80e8c/ios) · [Platform decisions](platforms/ios.md)

## iPadOS · Keep the same edit visible across two panes

![Keynote on iPad with an outline on the left and a column of slide previews on the right](../assets/screenshots/ipados.webp)

On iPad, the slide previews sit beside the outline. If the window narrows while you edit a slide's third bullet, which slide should stay visible? [Apple · Keynote on iPad](https://support.apple.com/guide/keynote-ipad/tan317e80e8c/ipados) · [Platform decisions](platforms/ipados.md)

## macOS · Trace a file selection into its editor

![CotEditor showing README.md selected in the file browser beside its Markdown source](../assets/screenshots/macos.webp)

Find the selected filename in the sidebar and again in the window title. The sidebar row identifies the open document even when the insertion point is far down the text. Hide the sidebar and check which cue remains. [CotEditor · File Browser](https://coteditor.com/) · [Platform decisions](platforms/macos.md)

Follow [Apple's Keynote walkthrough](https://support.apple.com/guide/keynote/change-the-working-view-tanae4979928/mac). Click a slide thumbnail in **Navigator** to display the slide on the canvas. Drag the thumbnail to change the slide order. Select an object on the slide and check what the [Format inspector](https://support.apple.com/en-ca/guide/keynote/tan391376b09/mac) is editing. Can you change the inspector's target without selecting a different slide? [Designing for macOS](platforms/macos.md)

### Developer workspaces and communication

Compare the [Xcode workspace](https://developer.apple.com/xcode/) and the [VS Code workbench](https://code.visualstudio.com/docs/editing/getting-started/userinterface). Find the controls that show open files, the active tab, and navigation history. In [Project Workspace](examples/index.html#app=project-workspace), check which position returns after jumping between symbols. In [Editor Workspace](examples/index.html#app=editor-workspace), check which selection returns after moving an editor group.

Compare [Discord's screen sharing controls](https://support.discord.com/hc/en-us/articles/360040816151-Go-Live-and-Screen-Share) with [Channel Chat](examples/index.html#app=channel-chat). In the example, stop sharing while writing in another channel. The call and message draft stay open. The example uses bundled media, not a live call.

## Windows · Compare the same destinations at two widths

| Expanded pane | Compact rail |
| --- | --- |
| ![Expanded NavigationView with labels](../assets/screenshots/windows-expanded.webp) | ![Compact NavigationView with the same icons](../assets/screenshots/windows-compact.webp) |

Compare the navigation pane in both views. The compact rail uses less space and keeps the destinations in the same order. Microsoft's generic labels and repeated icon show how the pane collapses. Use distinct names and icons when people need to recognize the destinations. [Microsoft · NavigationView](https://learn.microsoft.com/en-us/windows/apps/develop/ui/controls/navigationview) · [Platform decisions](platforms/windows.md)

## KDE · Separate the current folder from a command target

![Dolphin with a Places sidebar, current path and grid of file thumbnails](../assets/screenshots/kde.webp)

Read the current path above the grid. Choose a location in **Places** to show its contents. Select a thumbnail, then check which item **Rename** would act on before enabling the command. [KDE · Dolphin](https://apps.kde.org/dolphin/) · [Platform decisions](platforms/kde.md)

## Android · Follow the mailbox selection in Reply

![Reply on a large Android display with Inbox selected in a permanent navigation drawer beside message cards](../assets/screenshots/android.webp)

**Inbox** is selected, and the cards on the right show its messages. The visible mailbox names let you switch folders without opening the drawer. Opening a message takes a separate action. Decide where **Back** should take the reader from an open message. [Android Developers · Adaptive navigation codelab](https://developer.android.com/codelabs/basic-android-kotlin-compose-adaptive-navigation-for-large-screens) · [Platform decisions](platforms/android.md)

Before choosing a list-detail layout, name what each pane shows. A list of recordings beside the selected recording fits the pattern. A waveform beside its editing tools does not: the tools act on the waveform rather than list other waveforms to select. [Designing for Android](platforms/android.md)

## Web · Separate the viewport from browser controls

![Firefox Responsive Design Mode showing a narrow Mozilla Hacks page within a wider browser window](../assets/screenshots/web.webp)

The page heading wraps inside the narrow viewport while the browser window stays wide. In your app, open an editor and resize the viewport. Check that you can still reach the focused field, its label, and the save action. [Mozilla · Responsive Design Mode](https://firefox-source-docs.mozilla.org/devtools-user/responsive_design_mode/) · [Platform decisions](web.md)

## OBS · Distinguish the prepared scene from live output

![OBS Studio Mode showing Be Right Back on the left and a different live scene on the right](../assets/screenshots/obs.webp)

Compare the two monitors. The break card is in preview while the audience sees the scene on the right. If you are reviewing a custom dock, check what changes when you select another scene without using **Transition**. [OBS Project · Studio overview](https://obsproject.com/kb/obs-studio-overview) · [Platform decisions](obs.md)

## DAW plugins · Read one band against the combined response

![FabFilter Pro-Q 4 showing frequency ticks, several selected nodes, and a yellow curve for the combined response](../assets/screenshots/daw.webp)

Read a node's frequency on the horizontal axis. Where two bands overlap, compare the selected band with the combined response. Make sure the selected node remains identifiable while the spectrum moves. [Screenshot · FabFilter Pro-Q 4](https://www.fabfilter.com/products/pro-q-4-equalizer-plug-in) · [Platform decisions](daw.md)

## Material study · When does a key look pressed?

![Matched flat, raised satin, and pressed satin gain keys](../assets/key-light-study.svg)

Compare the upper rim and the contact shadow on keys with the same shape. Identify the direction of the light. Check whether the design distinguishes a physically depressed key from a control that stays on. [Lighting decisions and acceptance exercise](../visual-design/material-light.md)

## Original interface studies

Open [Interface Studio](examples/index.html) in a browser to compare an app at different window sizes. Each app connects several tasks, while the captures below isolate individual design decisions. The [interaction specimens](../assets/studies/interaction-specimens.html) open separately.

### Compare levels and trace a stopped signal

![Six channel strips align their gain faders, input meters, and mute controls. Music's Broadcast route is blocked.](../assets/studies/mixer.webp)

The earlier mixer capture shows the held peaks, input rails, and single **M** button on the Music strip. In the current [Monitor mix](examples/index.html#app=monitor-mix), compare the post-fader **Current** meter with the dedicated Music to Broadcast send switch. See the [mixer component rationale](design-md.md#component-rationale-for-a-live-mixer).

### Reflow without splitting a pair

![Wide and narrow time range inspectors keeping the same two time values side by side](../assets/studies/inspector.webp)

Find the same two endpoints after the label moves. [Rules for control groups at narrow widths](../visual-design/composition.md)

### Precision across inputs

![Pointer and touch editors for the same EQ band, both set to 1,250 Hz](../assets/studies/frequency.webp)

In each editor, find how to step the frequency and how to enter an exact value. [Precision input decisions](../interaction/input-feedback.md)

### Pending signal routes

![Source-by-destination matrix with Mic 2 to Broadcast pending while other routes remain on or off](../assets/studies/routing.webp)

Find Mic 2 in its source row and Broadcast in its destination column. Check how the intersection shows that the change is awaiting confirmation. [Routing matrix decisions](../components/patterns.md)

### Recovery without retyping

![Rename form before saving and after a connection failure with Room tone 02 retained and Retry available](../assets/studies/rename.webp)

After the failed save, check that the draft name remains and that **Retry** is available. [State and recovery decisions](../interaction/states.md)

## Visual presentation comparisons

The comparisons use the same content wherever possible. Open the [color and data specimens](../assets/appearance/color-specimens.html) or the [layout and typography specimens](../assets/appearance/form-specimens.html) in a browser to view them at their original size.

### Color roles and palette construction

![A selected input retains its warning and focus ring across themes](../assets/appearance/themes.webp)

[Assign color roles across themes](../visual-design/color.md)

### Typography and icons

![Equal and differentiated type roles for recording metadata](../assets/appearance/type.webp)

[Distinguish text roles and choose icons](../visual-design/typography-icons.md)

### Density and art direction

![Same channel peaks in stacked cards and a comparison table](../assets/appearance/density.webp)

[Choose the right density for the task](../visual-design/density-direction.md)

### Data presentation

![A temperature trace with and without a break at missing observations](../assets/appearance/signal.webp)

[Show missing observations](../visual-design/data-display.md)

### Motion and continuity

![A selected recording retains its identity after a queue reorder](../assets/appearance/motion.webp)

[Keep the selected object identifiable through motion](../visual-design/motion.md)

### Sequential and diverging color

![Teal buffer-use scale and signed gain-trim scale](../assets/appearance/palettes.webp)

[Choose a scale for magnitude or signed deviation](../visual-design/color.md)

### Labeling commands

![Three file commands with and without verbs](../assets/appearance/icons.webp)

[Name commands with verbs](../visual-design/typography-icons.md)

### Archive and console directions

![A warm title-led archive and a dark time-led console](../assets/appearance/direction.webp)

The archive gives the title more space. The console emphasizes time. Is the difference in pace a matter of color or composition? [Vary them separately](../visual-design/density-direction.md#give-the-product-a-recognizable-visual-voice) before associating either palette with a type of product.

### Accent area and meaning

![Colored channel badges compared with a single state accent](../assets/appearance/accent.webp)

Find the armed channel in each view. [Accent decisions](../visual-design/color.md#control-the-area-and-intensity-of-an-accent)

## Distinguish two purchases with the same total

The same merchant, date, and amount can describe two purchases. Compare the printed times and receipt numbers in the [Receipt library walkthrough](receipt-library.md). Then discard an actual duplicate and restore only that record from submission history. Verify the restored record by ID rather than by counting rows.
