import { ObjectFit, type ObjectFitProps } from '@monorepo-setup/pkg-react-ui'
import { Fragment } from 'react/jsx-runtime'

export default function ObjectFitDemo() {
  const objectFitValues: ObjectFitProps['objectFit'][] = ['contain', 'cover', 'fill', 'none', 'scale-down']

  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 24 }}>
      {objectFitValues.map(objectFit => (
        <Fragment key={objectFit}>
          <ObjectFit
            objectFit={objectFit}
            contentSize={{ width: 200, height: 200 }}
            style={{
              flex: '0 0 30vw',
              width: '30vw',
              height: '15vw',
              background: '#fff',
              border: '10px solid #0000000a',
              overflow: 'hidden',
              padding: 10,
            }}
          >
            <div
              style={{
                width: 200,
                height: 200,
                background: '#eee',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              {objectFit}
            </div>
          </ObjectFit>
          <ObjectFit
            objectFit={objectFit}
            contentSize={{ width: 200, height: 200 }}
            style={{
              flex: '0 0 15vw',
              width: '15vw',
              height: '30vw',
              background: '#fff',
              border: '10px solid #0000000a',
              overflow: 'hidden',
              padding: 10,
            }}
          >
            <div
              style={{
                width: 200,
                height: 200,
                background: '#eee',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              {objectFit}
            </div>
          </ObjectFit>
        </Fragment>
      ))}
    </div>
  )
}
