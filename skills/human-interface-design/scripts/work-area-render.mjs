export async function captureWorkArea(regions) {
  await document.fonts.ready;
  if (!regions.length) throw new Error('Pick visible regions to compare.');
  const geometry = ['box-left', 'box-top', 'box-width', 'box-height'];

  function intersections(nodes) {
    if (!nodes.length) return [];
    return new Promise(resolve => {
      const observer = new IntersectionObserver(entries => {
        observer.disconnect();
        resolve(entries);
      }, { root: document });
      for (const node of nodes) observer.observe(node);
    });
  }

  const values = await Promise.all(regions.map(async ({ selector, properties, within, role }) => {
    if (role !== undefined) properties ??= geometry;
    if (!properties?.length) throw new Error(`Choose properties to compare for ${selector}.`);
    const entries = await intersections(document.querySelectorAll(selector));
    for (const { target: node, intersectionRect, boundingClientRect: box } of entries) {
      if (!intersectionRect.width || !intersectionRect.height) continue;
      const scope = within === undefined ? null : node.parentElement?.closest(within);
      if (within !== undefined && !scope) continue;
      if (!node.checkVisibility({ opacityProperty: true, visibilityProperty: true, contentVisibilityAuto: true })) continue;

      const style = getComputedStyle(node);
      let origin;
      const styles = Object.fromEntries(properties.map(property => {
        if (!geometry.includes(property)) {
          const value = style.getPropertyValue(property);
          if (!value) throw new Error(`${selector}: unknown rendered property ${property}`);
          return [property, value];
        }
        const edge = property.slice(4);
        let metric = box[edge];
        if (scope && role === undefined && (edge === 'left' || edge === 'top')) {
          origin ??= scope.getBoundingClientRect();
          metric -= origin[edge];
        }
        return [property, `${Math.round(metric * 100) / 100}px`];
      }));
      const value = { selector, styles };
      if (role !== undefined) value.role = role;
      if (within !== undefined) value.within = within;
      return value;
    }
    const location = within === undefined ? '' : ` within ${within}`;
    throw new Error(`${selector} is not visible${location}. Open the matching work state before capturing.`);
  }));

  return { viewport: [innerWidth, innerHeight, devicePixelRatio], values };
}

function checkCaptures(before, after) {
  if (before.viewport.some((value, index) => value !== after.viewport[index])) {
    throw new Error(`Work-area viewport differs: ${before.viewport.join(' × ')} vs ${after.viewport.join(' × ')}`);
  }
  if (before.values.length !== after.values.length || !before.values.length) {
    throw new Error('Capture the same nonempty region list in both views.');
  }
}

function differences(identity, before, after) {
  const properties = Object.keys(before);
  if (properties.length !== Object.keys(after).length || properties.some(property => !Object.hasOwn(after, property))) {
    throw new Error(`Use the same property list for ${identity.role ?? identity.selector}.`);
  }
  return properties.flatMap(property => before[property] === after[property] ? [] :
    [{ ...identity, property, before: before[property], after: after[property] }]);
}

export function compareWorkArea(before, after) {
  checkCaptures(before, after);
  return before.values.flatMap(({ selector, styles, within, role }, index) => {
    const next = after.values[index];
    if (role !== undefined || next.role !== undefined) {
      throw new Error('Use compareCompositions for task roles. Omit role when capturing retained regions.');
    }
    if (within !== next.within) {
      throw new Error(`Keep the same within selector for ${selector}.`);
    }
    if (selector !== next.selector) throw new Error(`Keep the same selector for ${selector}.`);
    return differences({ selector }, styles, next.styles);
  });
}

export function compareCompositions(before, after) {
  checkCaptures(before, after);
  const remaining = new Map(after.values.map(({ role, styles }) => [role, styles]));
  return before.values.flatMap(({ role, styles }) => {
    const next = remaining.get(role);
    if (typeof role !== 'string' || !role.trim() || !remaining.delete(role)) {
      throw new Error(`Give each region a unique matching task role in both compositions: ${role}.`);
    }
    return differences({ role }, styles, next);
  });
}
